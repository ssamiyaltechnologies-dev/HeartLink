package com.ssamiyal.heartlink.core.navigation

import androidx.compose.animation.AnimatedContent
import androidx.compose.animation.fadeIn
import androidx.compose.animation.fadeOut
import androidx.compose.animation.togetherWith
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.padding
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.unit.dp
import androidx.lifecycle.compose.collectAsStateWithLifecycle
import com.ssamiyal.heartlink.core.common.appViewModel
import com.ssamiyal.heartlink.core.design.BrandBackground
import com.ssamiyal.heartlink.core.design.BrandWordmark
import com.ssamiyal.heartlink.core.design.LoadingScreen
import com.ssamiyal.heartlink.core.design.PlumMist
import com.ssamiyal.heartlink.core.design.PrimaryButton
import com.ssamiyal.heartlink.core.design.SecondaryButton
import com.ssamiyal.heartlink.feature.auth.AuthFlow
import com.ssamiyal.heartlink.feature.onboarding.ProfileSetupScreen
import com.ssamiyal.heartlink.feature.profile.HomeScreen

@Composable
fun HeartLinkRoot() {
    val vm = appViewModel { AppViewModel(it.authRepository, it.userAccountRepository, it.profileRepository) }
    val destination by vm.destination.collectAsStateWithLifecycle()
    val context = LocalContext.current
    val signOut = { vm.signOut(context) }

    AnimatedContent(
        targetState = destination,
        contentKey = { it::class },
        transitionSpec = { fadeIn() togetherWith fadeOut() },
        label = "root",
    ) { dest ->
        when (dest) {
            AppDestination.Loading -> LoadingScreen("Connecting…")
            AppDestination.SignedOut -> AuthFlow()
            is AppDestination.ProfileSetup -> ProfileSetupScreen(
                uid = dest.uid,
                existing = null,
                onDone = {},
                onCancel = null,
                onSignOut = signOut,
            )
            is AppDestination.Main -> {
                var editing by rememberSaveable { mutableStateOf(false) }
                if (editing) {
                    ProfileSetupScreen(
                        uid = dest.profile.uid,
                        existing = dest.profile,
                        onDone = { editing = false },
                        onCancel = { editing = false },
                        onSignOut = signOut,
                    )
                } else {
                    HomeScreen(dest.profile, onEditProfile = { editing = true }, onSignOut = signOut)
                }
            }
            AppDestination.ProfileUnavailable -> MessageScreen(
                title = "We couldn't load your profile",
                body = "Check your connection and try again.",
                primary = "Try again" to vm::retry,
                secondary = "Sign out" to signOut,
            )
        }
    }
}

/** Shown when the build has no google-services.json. */
@Composable
fun FirebaseNotConfiguredScreen() {
    MessageScreen(
        title = "Firebase isn't set up yet",
        body = "Download google-services.json for package com.ssamiyal.heartlink from the Firebase console, " +
            "put it in the app/ folder and rebuild. See docs/SETUP.md.",
    )
}

@Composable
private fun MessageScreen(
    title: String,
    body: String,
    primary: Pair<String, () -> Unit>? = null,
    secondary: Pair<String, () -> Unit>? = null,
) {
    BrandBackground {
        Column(
            modifier = Modifier.fillMaxSize().padding(24.dp),
            verticalArrangement = Arrangement.spacedBy(16.dp, Alignment.CenterVertically),
        ) {
            BrandWordmark()
            Text(title, style = MaterialTheme.typography.headlineMedium)
            Text(body, color = PlumMist)
            primary?.let { (label, action) -> PrimaryButton(label, onClick = action) }
            secondary?.let { (label, action) -> SecondaryButton(label, onClick = action) }
        }
    }
}
