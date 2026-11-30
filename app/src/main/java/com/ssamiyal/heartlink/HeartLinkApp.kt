package com.ssamiyal.heartlink

import android.app.Application
import com.google.firebase.FirebaseApp
import com.google.firebase.auth.FirebaseAuth
import com.google.firebase.firestore.FirebaseFirestore
import com.ssamiyal.heartlink.data.auth.AuthRepository
import com.ssamiyal.heartlink.data.auth.FirebaseAuthRepository
import com.ssamiyal.heartlink.data.auth.UserAccountRepository
import com.ssamiyal.heartlink.data.profile.FirestoreProfileRepository
import com.ssamiyal.heartlink.data.profile.ProfileRepository

class HeartLinkApp : Application() {

    /** Null when the build has no google-services.json; the UI then shows setup instructions. */
    var container: AppContainer? = null
        private set

    override fun onCreate() {
        super.onCreate()
        val firebase = FirebaseApp.getApps(this).firstOrNull() ?: FirebaseApp.initializeApp(this)
        container = firebase?.let(::AppContainer)
    }
}

/** Manual dependency container; one instance per process. */
class AppContainer(firebase: FirebaseApp) {
    private val auth = FirebaseAuth.getInstance(firebase)
    private val firestore = FirebaseFirestore.getInstance(firebase)

    val authRepository: AuthRepository = FirebaseAuthRepository(auth)
    val userAccountRepository = UserAccountRepository(firestore)
    val profileRepository: ProfileRepository = FirestoreProfileRepository(firestore)
}
