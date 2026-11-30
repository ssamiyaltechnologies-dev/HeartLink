package com.ssamiyal.heartlink.feature.profile

import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.Card
import androidx.compose.material3.CardDefaults
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Modifier
import androidx.compose.ui.unit.dp
import com.ssamiyal.heartlink.core.common.todayUtc
import com.ssamiyal.heartlink.core.design.BrandBackground
import com.ssamiyal.heartlink.core.design.BrandWordmark
import com.ssamiyal.heartlink.core.design.Coral
import com.ssamiyal.heartlink.core.design.Gold
import com.ssamiyal.heartlink.core.design.PlumMist
import com.ssamiyal.heartlink.core.design.PrimaryButton
import com.ssamiyal.heartlink.core.design.SecondaryButton
import com.ssamiyal.heartlink.domain.model.DatingProfile
import com.ssamiyal.heartlink.domain.usecase.ProfileRequirements

/** Milestone 1 home: shows the stored profile and whether it can enter discovery. */
@Composable
fun HomeScreen(profile: DatingProfile, onEditProfile: () -> Unit, onSignOut: () -> Unit) {
    val today = todayUtc()
    val discoveryIssues = ProfileRequirements.discoveryIssues(profile, today)

    BrandBackground {
        Column(
            modifier = Modifier
                .fillMaxSize()
                .verticalScroll(rememberScrollState())
                .padding(24.dp),
            verticalArrangement = Arrangement.spacedBy(16.dp),
        ) {
            BrandWordmark()
            Text("Hi, ${profile.displayName}", style = MaterialTheme.typography.headlineMedium)

            Card(
                shape = RoundedCornerShape(24.dp),
                colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surface),
                modifier = Modifier.fillMaxWidth(),
            ) {
                Column(Modifier.padding(20.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
                    Text(
                        "${profile.displayName}, ${ProfileRequirements.ageOn(profile.dateOfBirth, today)}",
                        style = MaterialTheme.typography.titleMedium,
                    )
                    Text(profile.intent.label, color = Coral)
                    Text(profile.bio, color = PlumMist)
                    Text(profile.interests.joinToString(" · "), color = Gold, style = MaterialTheme.typography.bodySmall)
                    val prefs = profile.preferences
                    Text(
                        "Meeting ${prefs.interestedIn.joinToString { it.label.lowercase() }} · ${prefs.minAge}–${prefs.maxAge} · within ${prefs.maxDistanceKm} km",
                        color = PlumMist,
                        style = MaterialTheme.typography.bodySmall,
                    )
                }
            }

            Text("Discovery", style = MaterialTheme.typography.titleMedium, color = Gold)
            if (discoveryIssues.isEmpty()) {
                Text("Your profile is ready to be discovered.", color = PlumMist)
            } else {
                Text("Your profile is hidden from discovery until you:", color = PlumMist)
                discoveryIssues.forEach { Text("• ${it.message}", color = MaterialTheme.colorScheme.onBackground) }
            }

            Spacer(Modifier.height(8.dp))
            PrimaryButton("Edit profile", onClick = onEditProfile)
            SecondaryButton("Sign out", onClick = onSignOut)
        }
    }
}
