package com.ssamiyal.heartlink.data.auth

import com.google.firebase.firestore.FieldValue
import com.google.firebase.firestore.FirebaseFirestore
import kotlinx.coroutines.tasks.await

/**
 * Private account metadata at users/{uid}. Owner-only; the rules allow creating it with exactly
 * [uid, createdAt, termsVersion] and afterwards touching only updatedAt.
 */
class UserAccountRepository(private val db: FirebaseFirestore) {

    suspend fun ensureAccount(uid: String) {
        val ref = db.collection(USERS).document(uid)
        if (ref.get().await().exists()) {
            ref.update("updatedAt", FieldValue.serverTimestamp()).await()
        } else {
            ref.set(
                mapOf(
                    "uid" to uid,
                    "createdAt" to FieldValue.serverTimestamp(),
                    // Signing in requires passing the Welcome consent gate, so every new account has
                    // accepted the current terms.
                    "termsVersion" to CURRENT_TERMS_VERSION,
                ),
            ).await()
        }
    }

    companion object {
        const val USERS = "users"
        const val CURRENT_TERMS_VERSION = 1
    }
}
