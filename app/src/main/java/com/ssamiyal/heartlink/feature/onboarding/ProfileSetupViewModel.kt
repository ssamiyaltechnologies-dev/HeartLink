package com.ssamiyal.heartlink.feature.onboarding

import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import com.google.firebase.FirebaseNetworkException
import com.google.firebase.firestore.FirebaseFirestoreException
import com.ssamiyal.heartlink.core.common.todayUtc
import com.ssamiyal.heartlink.data.profile.ProfileRepository
import com.ssamiyal.heartlink.domain.model.DatingProfile
import com.ssamiyal.heartlink.domain.model.DiscoveryPreferences
import com.ssamiyal.heartlink.domain.model.Gender
import com.ssamiyal.heartlink.domain.model.RelationshipIntent
import com.ssamiyal.heartlink.domain.usecase.ProfileIssue
import com.ssamiyal.heartlink.domain.usecase.ProfileRequirements
import kotlinx.coroutines.CancellationException
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.flow.update
import kotlinx.coroutines.launch
import java.time.LocalDate

data class ProfileForm(
    val displayName: String = "",
    val dateOfBirth: LocalDate? = null,
    val gender: Gender? = null,
    val intent: RelationshipIntent? = null,
    val interests: List<String> = emptyList(),
    val bio: String = "",
    val interestedIn: Set<Gender> = emptySet(),
    val minAge: Int = DiscoveryPreferences().minAge,
    val maxAge: Int = DiscoveryPreferences().maxAge,
    val maxDistanceKm: Int = DiscoveryPreferences().maxDistanceKm,
)

data class ProfileSetupUiState(
    val form: ProfileForm,
    val isNew: Boolean,
    val showErrors: Boolean = false,
    val saving: Boolean = false,
    val error: String? = null,
) {
    val missingRequired: List<String>
        get() = buildList {
            if (form.dateOfBirth == null) add("Add your date of birth")
            if (form.gender == null) add("Choose your gender")
            if (form.intent == null) add("Choose what you're looking for")
        }
}

class ProfileSetupViewModel(
    private val uid: String,
    existing: DatingProfile?,
    private val profiles: ProfileRepository,
) : ViewModel() {

    private val _state = MutableStateFlow(
        ProfileSetupUiState(form = existing?.toForm() ?: ProfileForm(), isNew = existing == null),
    )
    val state: StateFlow<ProfileSetupUiState> = _state.asStateFlow()

    private var photoUrls: List<String> = existing?.photoUrls.orEmpty()

    fun edit(change: ProfileForm.() -> ProfileForm) = _state.update { it.copy(form = it.form.change(), error = null) }

    fun toggleInterest(tag: String) = edit {
        when {
            tag in interests -> copy(interests = interests - tag)
            interests.size < ProfileRequirements.MAX_INTERESTS -> copy(interests = interests + tag)
            else -> this
        }
    }

    fun toggleInterestedIn(gender: Gender) = edit {
        copy(interestedIn = if (gender in interestedIn) interestedIn - gender else interestedIn + gender)
    }

    /** Validation issues for the current form, including fields not yet filled in. */
    fun issues(): Set<ProfileIssue> = buildProfile()?.let { ProfileRequirements.saveIssues(it, todayUtc()) }
        ?: buildSet {
            val f = _state.value.form
            f.dateOfBirth?.let { if (ProfileRequirements.ageOn(it, todayUtc()) < ProfileRequirements.MIN_AGE) add(ProfileIssue.UNDERAGE) }
        }

    fun save(onSaved: () -> Unit) {
        val s = _state.value
        if (s.saving) return
        val profile = buildProfile()
        if (profile == null || ProfileRequirements.saveIssues(profile, todayUtc()).isNotEmpty()) {
            _state.update { it.copy(showErrors = true) }
            return
        }
        _state.update { it.copy(saving = true, error = null) }
        viewModelScope.launch {
            try {
                if (s.isNew) profiles.createProfile(profile) else profiles.updateProfile(profile)
                _state.update { it.copy(saving = false, isNew = false) }
                onSaved()
            } catch (e: CancellationException) {
                throw e
            } catch (e: Exception) {
                _state.update { it.copy(saving = false, error = e.toMessage()) }
            }
        }
    }

    private fun buildProfile(): DatingProfile? {
        val f = _state.value.form
        return DatingProfile(
            uid = uid,
            displayName = f.displayName.trim(),
            dateOfBirth = f.dateOfBirth ?: return null,
            gender = f.gender ?: return null,
            bio = f.bio.trim(),
            interests = f.interests,
            intent = f.intent ?: return null,
            preferences = DiscoveryPreferences(f.minAge, f.maxAge, f.maxDistanceKm, f.interestedIn),
            photoUrls = photoUrls,
        )
    }
}

private fun DatingProfile.toForm() = ProfileForm(
    displayName = displayName,
    dateOfBirth = dateOfBirth,
    gender = gender,
    intent = intent,
    interests = interests,
    bio = bio,
    interestedIn = preferences.interestedIn,
    minAge = preferences.minAge,
    maxAge = preferences.maxAge,
    maxDistanceKm = preferences.maxDistanceKm,
)

private fun Exception.toMessage(): String = when {
    this is FirebaseNetworkException -> "No connection. Your profile will save when you're back online."
    this is FirebaseFirestoreException && code == FirebaseFirestoreException.Code.PERMISSION_DENIED ->
        "The server rejected this profile. Check your details and try again."
    this is FirebaseFirestoreException && code == FirebaseFirestoreException.Code.UNAVAILABLE ->
        "No connection. Your profile will save when you're back online."
    else -> "Couldn't save your profile. Please try again."
}
