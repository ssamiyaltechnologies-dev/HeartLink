package com.ssamiyal.heartlink.core.navigation

import android.content.Context
import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import com.ssamiyal.heartlink.data.auth.AuthRepository
import com.ssamiyal.heartlink.data.auth.UserAccountRepository
import com.ssamiyal.heartlink.data.profile.ProfileRepository
import com.ssamiyal.heartlink.data.profile.ProfileState
import com.ssamiyal.heartlink.domain.model.DatingProfile
import kotlinx.coroutines.CancellationException
import kotlinx.coroutines.ExperimentalCoroutinesApi
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.SharingStarted
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.combine
import kotlinx.coroutines.flow.distinctUntilChanged
import kotlinx.coroutines.flow.flatMapLatest
import kotlinx.coroutines.flow.flowOf
import kotlinx.coroutines.flow.launchIn
import kotlinx.coroutines.flow.map
import kotlinx.coroutines.flow.onEach
import kotlinx.coroutines.flow.stateIn
import kotlinx.coroutines.launch

sealed interface AppDestination {
    data object Loading : AppDestination
    data object SignedOut : AppDestination
    data class ProfileSetup(val uid: String) : AppDestination
    data class Main(val profile: DatingProfile) : AppDestination
    data object ProfileUnavailable : AppDestination
}

/** Routes from Firebase auth state: signed out → auth flow, new user → profile setup, returning → main. */
@OptIn(ExperimentalCoroutinesApi::class)
class AppViewModel(
    private val auth: AuthRepository,
    private val accounts: UserAccountRepository,
    private val profiles: ProfileRepository,
) : ViewModel() {

    private val retries = MutableStateFlow(0)

    val destination: StateFlow<AppDestination> =
        combine(auth.currentUser, retries) { user, _ -> user }
            .flatMapLatest { user ->
                if (user == null) {
                    flowOf(AppDestination.SignedOut)
                } else {
                    profiles.observeOwnProfile(user.uid).map { state ->
                        when (state) {
                            ProfileState.Loading -> AppDestination.Loading
                            ProfileState.Missing -> AppDestination.ProfileSetup(user.uid)
                            is ProfileState.Present -> AppDestination.Main(state.profile)
                            ProfileState.Unavailable -> AppDestination.ProfileUnavailable
                        }
                    }
                }
            }
            .stateIn(viewModelScope, SharingStarted.WhileSubscribed(5_000), AppDestination.Loading)

    init {
        auth.currentUser
            .map { it?.uid }
            .distinctUntilChanged()
            .onEach { uid ->
                if (uid == null) return@onEach
                try {
                    accounts.ensureAccount(uid)
                } catch (e: CancellationException) {
                    throw e
                } catch (_: Exception) {
                    // Offline or rules not yet deployed; retried on the next session start.
                }
            }
            .launchIn(viewModelScope)
    }

    fun retry() {
        retries.value++
    }

    fun signOut(context: Context) {
        viewModelScope.launch { auth.signOut(context) }
    }
}
