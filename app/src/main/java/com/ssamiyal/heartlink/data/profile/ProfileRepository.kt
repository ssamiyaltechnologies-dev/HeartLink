package com.ssamiyal.heartlink.data.profile

import com.ssamiyal.heartlink.domain.model.DatingProfile
import kotlinx.coroutines.flow.Flow

sealed interface ProfileState {
    data object Loading : ProfileState
    /** The server confirmed there is no profile yet. */
    data object Missing : ProfileState
    data class Present(val profile: DatingProfile) : ProfileState
    data object Unavailable : ProfileState
}

interface ProfileRepository {
    fun observeOwnProfile(uid: String): Flow<ProfileState>
    suspend fun createProfile(profile: DatingProfile)
    suspend fun updateProfile(profile: DatingProfile)
}
