package com.ssamiyal.heartlink.feature.auth

import android.app.Activity
import android.content.Context
import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import com.ssamiyal.heartlink.core.common.PhoneNumbers
import com.ssamiyal.heartlink.data.auth.AuthError
import com.ssamiyal.heartlink.data.auth.AuthException
import com.ssamiyal.heartlink.data.auth.AuthRepository
import com.ssamiyal.heartlink.data.auth.PhoneVerificationEvent
import com.ssamiyal.heartlink.data.auth.ResendHandle
import kotlinx.coroutines.Job
import kotlinx.coroutines.delay
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.flow.launchIn
import kotlinx.coroutines.flow.onEach
import kotlinx.coroutines.flow.update
import kotlinx.coroutines.launch

enum class AuthStep { WELCOME, PHONE, CODE }

data class AuthUiState(
    val step: AuthStep = AuthStep.WELCOME,
    val adultConfirmed: Boolean = false,
    val termsAccepted: Boolean = false,
    val countryCode: String = PhoneNumbers.DEFAULT_COUNTRY_CODE,
    val phoneNumber: String = "",
    val code: String = "",
    val sentTo: String? = null,
    val sending: Boolean = false,
    val verifying: Boolean = false,
    val googleBusy: Boolean = false,
    val resendSeconds: Int = 0,
    val error: String? = null,
) {
    val consentGiven: Boolean get() = adultConfirmed && termsAccepted
}

class AuthViewModel(private val auth: AuthRepository) : ViewModel() {

    private val _state = MutableStateFlow(AuthUiState())
    val state: StateFlow<AuthUiState> = _state.asStateFlow()

    // Kept out of UI state: these are credentials-adjacent and never rendered.
    private var verificationId: String? = null
    private var resendHandle: ResendHandle? = null
    private var verificationJob: Job? = null
    private var countdownJob: Job? = null

    fun setAdultConfirmed(value: Boolean) = _state.update { it.copy(adultConfirmed = value) }
    fun setTermsAccepted(value: Boolean) = _state.update { it.copy(termsAccepted = value) }
    fun setCountryCode(value: String) = _state.update { it.copy(countryCode = "+" + value.filter(Char::isDigit).take(3), error = null) }
    fun setPhoneNumber(value: String) = _state.update { it.copy(phoneNumber = value.filter(Char::isDigit).take(12), error = null) }
    fun setCode(value: String) = _state.update { it.copy(code = value.filter(Char::isDigit).take(OTP_LENGTH), error = null) }

    fun goToPhone() {
        if (_state.value.consentGiven) _state.update { it.copy(step = AuthStep.PHONE, error = null) }
    }

    fun back() {
        _state.update {
            when (it.step) {
                AuthStep.CODE -> it.copy(step = AuthStep.PHONE, code = "", error = null)
                else -> it.copy(step = AuthStep.WELCOME, error = null)
            }
        }
        if (_state.value.step != AuthStep.CODE) cancelVerification()
    }

    fun sendCode(activity: Activity) = startVerification(activity, resend = null)

    fun resendCode(activity: Activity) {
        if (_state.value.resendSeconds == 0) startVerification(activity, resendHandle)
    }

    private fun startVerification(activity: Activity, resend: ResendHandle?) {
        val s = _state.value
        val e164 = PhoneNumbers.toE164(s.countryCode, s.phoneNumber)
        if (e164 == null) {
            _state.update { it.copy(error = AuthError.INVALID_PHONE.message) }
            return
        }
        cancelVerification()
        _state.update { it.copy(sending = true, error = null) }
        verificationJob = auth.startPhoneVerification(activity, e164, resend)
            .onEach { event ->
                when (event) {
                    is PhoneVerificationEvent.CodeSent -> {
                        verificationId = event.verificationId
                        resendHandle = event.resend
                        _state.update { it.copy(step = AuthStep.CODE, sentTo = e164, code = "", sending = false) }
                        startResendCountdown()
                    }
                    PhoneVerificationEvent.AutoVerified -> _state.update { it.copy(sending = false, verifying = false) }
                    is PhoneVerificationEvent.Failed -> _state.update {
                        it.copy(sending = false, verifying = false, error = event.error.message)
                    }
                }
            }
            .launchIn(viewModelScope)
    }

    fun verifyCode() {
        val id = verificationId ?: return
        val code = _state.value.code
        if (code.length != OTP_LENGTH) {
            _state.update { it.copy(error = "Enter the $OTP_LENGTH-digit code") }
            return
        }
        _state.update { it.copy(verifying = true, error = null) }
        viewModelScope.launch {
            try {
                auth.verifyCode(id, code)
                cancelVerification()
                // Navigation follows the auth state change; nothing else to do here.
            } catch (e: AuthException) {
                _state.update { it.copy(error = e.error.message) }
            } finally {
                _state.update { it.copy(verifying = false) }
            }
        }
    }

    fun signInWithGoogle(activityContext: Context) {
        if (!_state.value.consentGiven || _state.value.googleBusy) return
        _state.update { it.copy(googleBusy = true, error = null) }
        viewModelScope.launch {
            try {
                auth.signInWithGoogle(activityContext)
            } catch (e: AuthException) {
                if (e.error != AuthError.CANCELLED) _state.update { it.copy(error = e.error.message) }
            } finally {
                _state.update { it.copy(googleBusy = false) }
            }
        }
    }

    private fun startResendCountdown() {
        countdownJob?.cancel()
        countdownJob = viewModelScope.launch {
            for (s in RESEND_SECONDS downTo 0) {
                _state.update { it.copy(resendSeconds = s) }
                if (s > 0) delay(1_000)
            }
        }
    }

    private fun cancelVerification() {
        verificationJob?.cancel()
        verificationJob = null
    }

    companion object {
        const val OTP_LENGTH = 6
        const val RESEND_SECONDS = 30
    }
}
