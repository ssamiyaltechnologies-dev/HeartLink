package com.ssamiyal.heartlink.domain.usecase

import com.ssamiyal.heartlink.domain.model.DatingProfile
import java.time.LocalDate
import java.time.Period

enum class ProfileIssue(val message: String) {
    NAME_INVALID("Display name must be 2–40 characters"),
    UNDERAGE("You must be 18 or older to use HeartLink"),
    BIO_TOO_SHORT("Write at least ${ProfileRequirements.MIN_BIO} characters about yourself"),
    BIO_TOO_LONG("Bio can be at most ${ProfileRequirements.MAX_BIO} characters"),
    TOO_FEW_INTERESTS("Pick at least ${ProfileRequirements.MIN_INTERESTS} interests"),
    TOO_MANY_INTERESTS("Pick at most ${ProfileRequirements.MAX_INTERESTS} interests"),
    NO_INTERESTED_IN("Choose who you'd like to meet"),
    INVALID_AGE_RANGE("Preferred ages must be between 18 and ${ProfileRequirements.MAX_PREF_AGE}"),
    NO_PHOTO("Add at least one photo (photo upload arrives in the next update)"),
}

/**
 * Hard requirements a profile must meet. These are eligibility constraints, kept separate from
 * compatibility ranking: a profile with any issue never enters discovery.
 *
 * The same limits are enforced server-side in firestore.rules; keep the two in sync.
 */
object ProfileRequirements {
    const val MIN_AGE = 18
    const val MAX_PREF_AGE = 80
    const val MIN_NAME = 2
    const val MAX_NAME = 40
    const val MIN_BIO = 20
    const val MAX_BIO = 500
    const val MIN_INTERESTS = 3
    const val MAX_INTERESTS = 10

    fun ageOn(dateOfBirth: LocalDate, today: LocalDate): Int = Period.between(dateOfBirth, today).years

    /** Issues that block saving the profile at all. */
    fun saveIssues(profile: DatingProfile, today: LocalDate): Set<ProfileIssue> = buildSet {
        if (profile.displayName.trim().length !in MIN_NAME..MAX_NAME) add(ProfileIssue.NAME_INVALID)
        if (ageOn(profile.dateOfBirth, today) < MIN_AGE) add(ProfileIssue.UNDERAGE)
        val bio = profile.bio.trim()
        if (bio.length < MIN_BIO) add(ProfileIssue.BIO_TOO_SHORT)
        if (bio.length > MAX_BIO) add(ProfileIssue.BIO_TOO_LONG)
        if (profile.interests.size < MIN_INTERESTS) add(ProfileIssue.TOO_FEW_INTERESTS)
        if (profile.interests.size > MAX_INTERESTS) add(ProfileIssue.TOO_MANY_INTERESTS)
        val prefs = profile.preferences
        if (prefs.interestedIn.isEmpty()) add(ProfileIssue.NO_INTERESTED_IN)
        if (prefs.minAge < MIN_AGE || prefs.maxAge > MAX_PREF_AGE || prefs.minAge > prefs.maxAge) {
            add(ProfileIssue.INVALID_AGE_RANGE)
        }
    }

    /** Issues that keep a saved profile out of discovery. Empty means discoverable. */
    fun discoveryIssues(profile: DatingProfile, today: LocalDate): Set<ProfileIssue> =
        saveIssues(profile, today) + if (profile.photoUrls.isEmpty()) setOf(ProfileIssue.NO_PHOTO) else emptySet()

    fun isDiscoverable(profile: DatingProfile, today: LocalDate): Boolean = discoveryIssues(profile, today).isEmpty()
}
