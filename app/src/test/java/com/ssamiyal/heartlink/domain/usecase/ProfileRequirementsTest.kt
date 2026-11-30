package com.ssamiyal.heartlink.domain.usecase

import com.ssamiyal.heartlink.domain.model.DatingProfile
import com.ssamiyal.heartlink.domain.model.DiscoveryPreferences
import com.ssamiyal.heartlink.domain.model.Gender
import com.ssamiyal.heartlink.domain.model.RelationshipIntent
import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertTrue
import org.junit.Test
import java.time.LocalDate

class ProfileRequirementsTest {

    private val today = LocalDate.of(2026, 10, 27)

    private fun profile(
        dob: LocalDate = LocalDate.of(1998, 3, 14),
        name: String = "Asha",
        bio: String = "Weekend trekker, weekday product designer.",
        interests: List<String> = listOf("Hiking", "Coffee", "Art"),
        prefs: DiscoveryPreferences = DiscoveryPreferences(24, 34, 30, setOf(Gender.MAN)),
        photos: List<String> = listOf("https://example.invalid/p.jpg"),
    ) = DatingProfile("u1", name, dob, Gender.WOMAN, bio, interests, RelationshipIntent.LONG_TERM, prefs, photos)

    @Test fun completeAdultProfileIsDiscoverable() {
        assertTrue(ProfileRequirements.isDiscoverable(profile(), today))
    }

    @Test fun eighteenthBirthdayTodayIsAllowed() {
        assertTrue(ProfileIssue.UNDERAGE !in ProfileRequirements.saveIssues(profile(dob = today.minusYears(18)), today))
    }

    @Test fun dayBeforeEighteenthBirthdayIsUnderage() {
        val dob = today.minusYears(18).plusDays(1)
        val issues = ProfileRequirements.discoveryIssues(profile(dob = dob), today)
        assertTrue(ProfileIssue.UNDERAGE in issues)
        assertFalse(ProfileRequirements.isDiscoverable(profile(dob = dob), today))
    }

    @Test fun incompleteProfilesStayOutOfDiscovery() {
        val p = profile(name = " A ", bio = "hi", interests = listOf("Art"), prefs = DiscoveryPreferences(interestedIn = emptySet()))
        assertEquals(
            setOf(
                ProfileIssue.NAME_INVALID,
                ProfileIssue.BIO_TOO_SHORT,
                ProfileIssue.TOO_FEW_INTERESTS,
                ProfileIssue.NO_INTERESTED_IN,
            ),
            ProfileRequirements.saveIssues(p, today),
        )
    }

    @Test fun photoIsRequiredForDiscoveryButNotForSaving() {
        val p = profile(photos = emptyList())
        assertTrue(ProfileRequirements.saveIssues(p, today).isEmpty())
        assertEquals(setOf(ProfileIssue.NO_PHOTO), ProfileRequirements.discoveryIssues(p, today))
    }

    @Test fun preferredAgesMustBeAdultAndOrdered() {
        val below = profile(prefs = DiscoveryPreferences(17, 30, 30, setOf(Gender.MAN)))
        val inverted = profile(prefs = DiscoveryPreferences(40, 30, 30, setOf(Gender.MAN)))
        assertTrue(ProfileIssue.INVALID_AGE_RANGE in ProfileRequirements.saveIssues(below, today))
        assertTrue(ProfileIssue.INVALID_AGE_RANGE in ProfileRequirements.saveIssues(inverted, today))
    }
}
