package com.ssamiyal.heartlink.data.auth

import android.app.Activity
import android.content.Context
import kotlinx.coroutines.flow.Flow

data class AuthUser(val uid: String, val phoneNumber: String?, val email: String?)

enum class AuthError(val message: String) {
    INVALID_PHONE("That phone number doesn't look right"),
    INVALID_CODE("That code is incorrect. Check the SMS and try again"),
    CODE_EXPIRED("That code has expired. Request a new one"),
    TOO_MANY_REQUESTS("Too many attempts. Please wait a while and try again"),
    NETWORK("No connection. Check your internet and try again"),
    CANCELLED("Sign-in was cancelled"),
    NO_GOOGLE_ACCOUNT("No Google account found on this device"),
    NOT_CONFIGURED("Sign-in isn't configured for this build yet"),
    UNKNOWN("Something went wrong. Please try again"),
}

class AuthException(val error: AuthError, cause: Throwable? = null) : Exception(error.name, cause)

/** Opaque handle that lets the same phone verification be re-sent without a new reCAPTCHA. */
class ResendHandle internal constructor(internal val token: Any)

sealed interface PhoneVerificationEvent {
    data class CodeSent(val verificationId: String, val resend: ResendHandle) : PhoneVerificationEvent
    /** The device verified the SMS on its own and the user is already signed in. */
    data object AutoVerified : PhoneVerificationEvent
    data class Failed(val error: AuthError) : PhoneVerificationEvent
}

interface AuthRepository {
    /** Emits the signed-in user, or null; restores a persisted session on start. */
    val currentUser: Flow<AuthUser?>

    /**
     * Starts SMS verification. The flow stays open after [PhoneVerificationEvent.CodeSent] so that
     * automatic retrieval can still complete; cancel collection once the user is signed in.
     */
    fun startPhoneVerification(
        activity: Activity,
        phoneE164: String,
        resend: ResendHandle? = null,
    ): Flow<PhoneVerificationEvent>

    /** @throws AuthException */
    suspend fun verifyCode(verificationId: String, code: String)

    /** Shows the Credential Manager Google account sheet. @throws AuthException */
    suspend fun signInWithGoogle(activityContext: Context)

    suspend fun signOut(context: Context)
}
