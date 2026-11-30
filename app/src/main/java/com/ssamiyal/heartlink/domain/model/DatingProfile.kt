package com.ssamiyal.heartlink.domain.model

import java.time.LocalDate

enum class Gender(val label: String) {
    WOMAN("Woman"),
    MAN("Man"),
    NON_BINARY("Non-binary"),
}

enum class RelationshipIntent(val label: String) {
    MARRIAGE("Marriage"),
    LIFE_PARTNER("Life partner"),
    LONG_TERM("Long-term relationship"),
    LONG_TERM_OPEN("Long-term, taking it slow"),
}

data class DiscoveryPreferences(
    val minAge: Int = 21,
    val maxAge: Int = 35,
    val maxDistanceKm: Int = 50,
    val interestedIn: Set<Gender> = emptySet(),
)

/**
 * A dater's own profile as stored at profiles/{uid}. Photos are written by the moderated upload
 * pipeline (Milestone 2), never directly by the client, so [photoUrls] is read-only here.
 */
data class DatingProfile(
    val uid: String,
    val displayName: String,
    val dateOfBirth: LocalDate,
    val gender: Gender,
    val bio: String,
    val interests: List<String>,
    val intent: RelationshipIntent,
    val preferences: DiscoveryPreferences,
    val photoUrls: List<String> = emptyList(),
)

/** Interest tags offered in profile setup. Free-text interests are deliberately not supported yet. */
val InterestCatalog: List<String> = listOf(
    "Travel", "Cooking", "Music", "Movies", "Reading", "Fitness", "Yoga", "Cricket",
    "Football", "Hiking", "Photography", "Art", "Dance", "Gaming", "Tech", "Startups",
    "Spirituality", "Volunteering", "Pets", "Foodie", "Coffee", "Poetry", "Theatre", "Fashion",
)
