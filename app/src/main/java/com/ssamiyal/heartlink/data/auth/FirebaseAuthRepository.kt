package com.ssamiyal.heartlink.data.auth

import android.annotation.SuppressLint
import android.app.Activity
import android.content.Context
import androidx.credentials.ClearCredentialStateRequest
import androidx.credentials.CredentialManager
import androidx.credentials.CustomCredential
import androidx.credentials.GetCredentialRequest
import androidx.credentials.exceptions.GetCredentialCancellationException
import androidx.credentials.exceptions.GetCredentialException
import androidx.credentials.exceptions.NoCredentialException
import com.google.android.libraries.identity.googleid.GetSignInWithGoogleOption
import com.google.android.libraries.identity.googleid.GoogleIdTokenCredential
import com.google.android.libraries.identity.googleid.GoogleIdTokenParsingException
import com.google.firebase.FirebaseException
import com.google.firebase.FirebaseNetworkException
import com.google.firebase.FirebaseTooManyRequestsException
import com.google.firebase.auth.FirebaseAuth
import com.google.firebase.auth.FirebaseAuthInvalidCredentialsException
import com.google.firebase.auth.GoogleAuthProvider
import com.google.firebase.auth.PhoneAuthCredential
import com.google.firebase.auth.PhoneAuthOptions
import com.google.firebase.auth.PhoneAuthProvider
import kotlinx.coroutines.CancellationException
import kotlinx.coroutines.channels.awaitClose
import kotlinx.coroutines.flow.Flow
import kotlinx.coroutines.flow.callbackFlow
import kotlinx.coroutines.flow.distinctUntilChanged
import kotlinx.coroutines.launch
import kotlinx.coroutines.tasks.await
import java.util.concurrent.TimeUnit

/**
 * Firebase-backed auth. Never logs phone numbers, OTPs, ID tokens or exception messages, since
 * Firebase exception messages can echo user input.
 */
class FirebaseAuthRepository(private val auth: FirebaseAuth) : AuthRepository {

    override val currentUser: Flow<AuthUser?> = callbackFlow {
        val listener = FirebaseAuth.AuthStateListener { fa ->
            trySend(fa.currentUser?.let { AuthUser(it.uid, it.phoneNumber, it.email) })
        }
        auth.addAuthStateListener(listener)
        awaitClose { auth.removeAuthStateListener(listener) }
    }.distinctUntilChanged()

    override fun startPhoneVerification(
        activity: Activity,
        phoneE164: String,
        resend: ResendHandle?,
    ): Flow<PhoneVerificationEvent> = callbackFlow {
        val callbacks = object : PhoneAuthProvider.OnVerificationStateChangedCallbacks() {
            override fun onVerificationCompleted(credential: PhoneAuthCredential) {
                launch {
                    val event = try {
                        auth.signInWithCredential(credential).await()
                        PhoneVerificationEvent.AutoVerified
                    } catch (e: CancellationException) {
                        throw e
                    } catch (e: Exception) {
                        PhoneVerificationEvent.Failed(e.toAuthError())
                    }
                    send(event)
                    close()
                }
            }

            override fun onVerificationFailed(e: FirebaseException) {
                trySend(PhoneVerificationEvent.Failed(e.toAuthError()))
                close()
            }

            override fun onCodeSent(verificationId: String, token: PhoneAuthProvider.ForceResendingToken) {
                trySend(PhoneVerificationEvent.CodeSent(verificationId, ResendHandle(token)))
            }
        }

        val options = PhoneAuthOptions.newBuilder(auth)
            .setPhoneNumber(phoneE164)
            .setTimeout(60L, TimeUnit.SECONDS)
            .setActivity(activity)
            .setCallbacks(callbacks)
            .apply { (resend?.token as? PhoneAuthProvider.ForceResendingToken)?.let(::setForceResendingToken) }
            .build()
        PhoneAuthProvider.verifyPhoneNumber(options)
        awaitClose()
    }

    override suspend fun verifyCode(verificationId: String, code: String) {
        val credential = PhoneAuthProvider.getCredential(verificationId, code)
        try {
            auth.signInWithCredential(credential).await()
        } catch (e: CancellationException) {
            throw e
        } catch (e: Exception) {
            throw AuthException(e.toAuthError(), e)
        }
    }

    override suspend fun signInWithGoogle(activityContext: Context) {
        val webClientId = webClientId(activityContext) ?: throw AuthException(AuthError.NOT_CONFIGURED)
        val request = GetCredentialRequest.Builder()
            .addCredentialOption(GetSignInWithGoogleOption.Builder(webClientId).build())
            .build()
        try {
            val credential = CredentialManager.create(activityContext)
                .getCredential(activityContext, request)
                .credential
            if (credential !is CustomCredential ||
                credential.type != GoogleIdTokenCredential.TYPE_GOOGLE_ID_TOKEN_CREDENTIAL
            ) {
                throw AuthException(AuthError.UNKNOWN)
            }
            val idToken = GoogleIdTokenCredential.createFrom(credential.data).idToken
            auth.signInWithCredential(GoogleAuthProvider.getCredential(idToken, null)).await()
        } catch (e: CancellationException) {
            throw e
        } catch (e: AuthException) {
            throw e
        } catch (e: Exception) {
            throw AuthException(e.toAuthError(), e)
        }
    }

    override suspend fun signOut(context: Context) {
        auth.signOut()
        // Forget the chosen Google account so the next sign-in shows the account picker again.
        runCatching { CredentialManager.create(context).clearCredentialState(ClearCredentialStateRequest()) }
    }

    /** default_web_client_id is generated from google-services.json once Google sign-in is enabled. */
    @SuppressLint("DiscouragedApi")
    private fun webClientId(context: Context): String? {
        val id = context.resources.getIdentifier("default_web_client_id", "string", context.packageName)
        return if (id == 0) null else context.getString(id)
    }
}

private fun Throwable.toAuthError(): AuthError = when (this) {
    is GetCredentialCancellationException -> AuthError.CANCELLED
    is NoCredentialException -> AuthError.NO_GOOGLE_ACCOUNT
    is GetCredentialException -> AuthError.UNKNOWN
    is GoogleIdTokenParsingException -> AuthError.UNKNOWN
    is FirebaseNetworkException -> AuthError.NETWORK
    is FirebaseTooManyRequestsException -> AuthError.TOO_MANY_REQUESTS
    is FirebaseAuthInvalidCredentialsException -> when (errorCode) {
        "ERROR_INVALID_PHONE_NUMBER" -> AuthError.INVALID_PHONE
        "ERROR_SESSION_EXPIRED" -> AuthError.CODE_EXPIRED
        else -> AuthError.INVALID_CODE
    }
    else -> AuthError.UNKNOWN
}
