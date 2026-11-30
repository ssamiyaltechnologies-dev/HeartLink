package com.ssamiyal.heartlink.data.profile

import com.google.firebase.Timestamp
import com.google.firebase.firestore.DocumentSnapshot
import com.google.firebase.firestore.FieldValue
import com.google.firebase.firestore.FirebaseFirestore
import com.ssamiyal.heartlink.domain.model.DatingProfile
import com.ssamiyal.heartlink.domain.model.DiscoveryPreferences
import com.ssamiyal.heartlink.domain.model.Gender
import com.ssamiyal.heartlink.domain.model.RelationshipIntent
import kotlinx.coroutines.channels.awaitClose
import kotlinx.coroutines.flow.Flow
import kotlinx.coroutines.flow.callbackFlow
import kotlinx.coroutines.tasks.await
import java.time.ZoneOffset
import java.util.Date

/**
 * profiles/{uid}. Field names and allowed keys must match firestore.rules. Mapping is done by hand
 * rather than with toObject() so unknown or server-only fields never round-trip through the client.
 */
class FirestoreProfileRepository(private val db: FirebaseFirestore) : ProfileRepository {

    private fun doc(uid: String) = db.collection(PROFILES).document(uid)

    override fun observeOwnProfile(uid: String): Flow<ProfileState> = callbackFlow {
        trySend(ProfileState.Loading)
        val registration = doc(uid).addSnapshotListener { snapshot, error ->
            when {
                error != null -> trySend(ProfileState.Unavailable)
                snapshot == null -> Unit
                snapshot.exists() -> trySend(snapshot.toProfile()?.let(ProfileState::Present) ?: ProfileState.Unavailable)
                // An empty cache doesn't mean the profile doesn't exist; wait for the server.
                !snapshot.metadata.isFromCache -> trySend(ProfileState.Missing)
            }
        }
        awaitClose { registration.remove() }
    }

    override suspend fun createProfile(profile: DatingProfile) {
        val data = profile.toEditableFields() + mapOf(
            "uid" to profile.uid,
            "createdAt" to FieldValue.serverTimestamp(),
            "updatedAt" to FieldValue.serverTimestamp(),
        )
        doc(profile.uid).set(data).await()
    }

    override suspend fun updateProfile(profile: DatingProfile) {
        doc(profile.uid).update(profile.toEditableFields() + ("updatedAt" to FieldValue.serverTimestamp())).await()
    }

    companion object {
        const val PROFILES = "profiles"
    }
}

private fun DatingProfile.toEditableFields(): Map<String, Any> = mapOf(
    "displayName" to displayName.trim(),
    "dateOfBirth" to Timestamp(Date.from(dateOfBirth.atStartOfDay(ZoneOffset.UTC).toInstant())),
    "gender" to gender.name,
    "bio" to bio.trim(),
    "interests" to interests,
    "intent" to intent.name,
    "preferences" to mapOf(
        "minAge" to preferences.minAge,
        "maxAge" to preferences.maxAge,
        "maxDistanceKm" to preferences.maxDistanceKm,
        "interestedIn" to preferences.interestedIn.map { it.name }.sorted(),
    ),
)

private fun DocumentSnapshot.toProfile(): DatingProfile? = runCatching {
    @Suppress("UNCHECKED_CAST")
    val prefs = get("preferences") as Map<String, Any?>
    @Suppress("UNCHECKED_CAST")
    DatingProfile(
        uid = id,
        displayName = getString("displayName")!!,
        dateOfBirth = getTimestamp("dateOfBirth")!!.toDate().toInstant().atZone(ZoneOffset.UTC).toLocalDate(),
        gender = Gender.valueOf(getString("gender")!!),
        bio = getString("bio").orEmpty(),
        interests = (get("interests") as? List<String>).orEmpty(),
        intent = RelationshipIntent.valueOf(getString("intent")!!),
        preferences = DiscoveryPreferences(
            minAge = (prefs["minAge"] as Number).toInt(),
            maxAge = (prefs["maxAge"] as Number).toInt(),
            maxDistanceKm = (prefs["maxDistanceKm"] as Number).toInt(),
            interestedIn = (prefs["interestedIn"] as List<String>).mapNotNull { name ->
                Gender.entries.firstOrNull { it.name == name }
            }.toSet(),
        ),
        photoUrls = (get("photoUrls") as? List<String>).orEmpty(),
    )
}.getOrNull()
