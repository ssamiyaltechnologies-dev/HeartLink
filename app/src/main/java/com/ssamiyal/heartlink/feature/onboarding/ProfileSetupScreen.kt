package com.ssamiyal.heartlink.feature.onboarding

import androidx.activity.compose.BackHandler
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.ExperimentalLayoutApi
import androidx.compose.foundation.layout.FlowRow
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.imePadding
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.text.KeyboardOptions
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.DatePicker
import androidx.compose.material3.DatePickerDialog
import androidx.compose.material3.ExperimentalMaterial3Api
import androidx.compose.material3.FilterChip
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedButton
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.RangeSlider
import androidx.compose.material3.Slider
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.material3.rememberDatePickerState
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.runtime.setValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.text.input.KeyboardCapitalization
import androidx.compose.ui.unit.dp
import androidx.lifecycle.compose.collectAsStateWithLifecycle
import com.ssamiyal.heartlink.core.common.appViewModel
import com.ssamiyal.heartlink.core.common.todayUtc
import com.ssamiyal.heartlink.core.design.BrandBackground
import com.ssamiyal.heartlink.core.design.ErrorText
import com.ssamiyal.heartlink.core.design.Gold
import com.ssamiyal.heartlink.core.design.PlumMist
import com.ssamiyal.heartlink.core.design.PrimaryButton
import com.ssamiyal.heartlink.domain.model.DatingProfile
import com.ssamiyal.heartlink.domain.model.Gender
import com.ssamiyal.heartlink.domain.model.InterestCatalog
import com.ssamiyal.heartlink.domain.model.RelationshipIntent
import com.ssamiyal.heartlink.domain.usecase.ProfileIssue
import com.ssamiyal.heartlink.domain.usecase.ProfileRequirements
import java.time.Instant
import java.time.LocalDate
import java.time.ZoneOffset
import java.time.format.DateTimeFormatter
import kotlin.math.roundToInt

/**
 * Creates the signed-in user's profile, or edits it when [existing] is given.
 * [onDone] is called after a successful save, [onCancel] (edit mode only) when the user backs out.
 */
@OptIn(ExperimentalLayoutApi::class)
@Composable
fun ProfileSetupScreen(
    uid: String,
    existing: DatingProfile?,
    onDone: () -> Unit,
    onCancel: (() -> Unit)?,
    onSignOut: () -> Unit,
) {
    val vm = appViewModel(key = "profile-form-$uid") { ProfileSetupViewModel(uid, existing, it.profileRepository) }
    val state by vm.state.collectAsStateWithLifecycle()
    val form = state.form
    val issues = vm.issues()
    var showDatePicker by rememberSaveable { mutableStateOf(false) }

    BackHandler(enabled = onCancel != null) { onCancel?.invoke() }

    BrandBackground {
        Column(
            modifier = Modifier
                .fillMaxSize()
                .imePadding()
                .verticalScroll(rememberScrollState())
                .padding(horizontal = 24.dp, vertical = 24.dp),
            verticalArrangement = Arrangement.spacedBy(14.dp),
        ) {
            Row(horizontalArrangement = Arrangement.SpaceBetween, modifier = Modifier.fillMaxWidth()) {
                if (onCancel != null) TextButton(onClick = onCancel) { Text("‹ Cancel") } else Spacer(Modifier)
                TextButton(onClick = onSignOut) { Text("Sign out") }
            }
            Text(
                if (state.isNew) "Let's build your profile" else "Edit your profile",
                style = MaterialTheme.typography.headlineMedium,
            )
            Text("Your intentions come first here. Only your first name and age are shown to matches.", color = PlumMist)

            OutlinedTextField(
                value = form.displayName,
                onValueChange = { v -> vm.edit { copy(displayName = v.take(ProfileRequirements.MAX_NAME)) } },
                label = { Text("First name") },
                singleLine = true,
                keyboardOptions = KeyboardOptions(capitalization = KeyboardCapitalization.Words),
                modifier = Modifier.fillMaxWidth(),
            )

            // Date of birth is fixed once the profile exists (enforced in firestore.rules).
            OutlinedButton(
                onClick = { showDatePicker = true },
                enabled = state.isNew,
                modifier = Modifier.fillMaxWidth(),
            ) {
                Text(
                    form.dateOfBirth?.let {
                        "Born ${it.format(DateTimeFormatter.ofPattern("d MMM yyyy"))} · ${ProfileRequirements.ageOn(it, todayUtc())} years"
                    } ?: "Date of birth",
                )
            }
            Text(
                if (state.isNew) {
                    "Matches see your age, never your birth date. It can't be changed later, so double-check it."
                } else {
                    "Date of birth can't be changed after sign-up."
                },
                color = PlumMist,
                style = MaterialTheme.typography.bodySmall,
            )

            SectionLabel("I am")
            FlowRow(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                Gender.entries.forEach { g ->
                    FilterChip(selected = form.gender == g, onClick = { vm.edit { copy(gender = g) } }, label = { Text(g.label) })
                }
            }

            SectionLabel("Looking for")
            FlowRow(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                RelationshipIntent.entries.forEach { i ->
                    FilterChip(selected = form.intent == i, onClick = { vm.edit { copy(intent = i) } }, label = { Text(i.label) })
                }
            }

            SectionLabel("Interested in meeting")
            FlowRow(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                Gender.entries.forEach { g ->
                    FilterChip(selected = g in form.interestedIn, onClick = { vm.toggleInterestedIn(g) }, label = { Text(g.label) })
                }
            }

            SectionLabel("Interests · ${form.interests.size}/${ProfileRequirements.MAX_INTERESTS}")
            FlowRow(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                InterestCatalog.forEach { tag ->
                    FilterChip(selected = tag in form.interests, onClick = { vm.toggleInterest(tag) }, label = { Text(tag) })
                }
            }

            OutlinedTextField(
                value = form.bio,
                onValueChange = { v -> vm.edit { copy(bio = v.take(ProfileRequirements.MAX_BIO)) } },
                label = { Text("About you") },
                supportingText = { Text("${form.bio.trim().length}/${ProfileRequirements.MAX_BIO}") },
                minLines = 3,
                keyboardOptions = KeyboardOptions(capitalization = KeyboardCapitalization.Sentences),
                modifier = Modifier.fillMaxWidth(),
            )

            SectionLabel("Ages ${form.minAge}–${form.maxAge}")
            RangeSlider(
                value = form.minAge.toFloat()..form.maxAge.toFloat(),
                onValueChange = { r -> vm.edit { copy(minAge = r.start.roundToInt(), maxAge = r.endInclusive.roundToInt()) } },
                valueRange = ProfileRequirements.MIN_AGE.toFloat()..ProfileRequirements.MAX_PREF_AGE.toFloat(),
                steps = ProfileRequirements.MAX_PREF_AGE - ProfileRequirements.MIN_AGE - 1,
            )

            SectionLabel("Within ${form.maxDistanceKm} km")
            Slider(
                value = form.maxDistanceKm.toFloat(),
                onValueChange = { v -> vm.edit { copy(maxDistanceKm = (v / 5).roundToInt() * 5) } },
                valueRange = 5f..200f,
            )

            if (state.showErrors) {
                (state.missingRequired + issues.map { it.message }).forEach { ErrorText(it) }
            } else if (ProfileIssue.UNDERAGE in issues) {
                ErrorText(ProfileIssue.UNDERAGE.message)
            }
            ErrorText(state.error)

            Spacer(Modifier.height(4.dp))
            PrimaryButton(
                if (state.isNew) "Create profile" else "Save changes",
                onClick = { vm.save(onDone) },
                loading = state.saving,
            )
            Spacer(Modifier.height(24.dp))
        }
    }

    if (showDatePicker) {
        DateOfBirthDialog(
            initial = form.dateOfBirth,
            onPicked = { date -> vm.edit { copy(dateOfBirth = date) } },
            onDismiss = { showDatePicker = false },
        )
    }
}

@Composable
private fun SectionLabel(text: String) {
    Text(text, style = MaterialTheme.typography.titleMedium, color = Gold, modifier = Modifier.padding(top = 6.dp))
}

@OptIn(ExperimentalMaterial3Api::class)
@Composable
private fun DateOfBirthDialog(initial: LocalDate?, onPicked: (LocalDate) -> Unit, onDismiss: () -> Unit) {
    val today = todayUtc()
    val default = initial ?: today.minusYears(25)
    val pickerState = rememberDatePickerState(
        initialSelectedDateMillis = default.atStartOfDay(ZoneOffset.UTC).toInstant().toEpochMilli(),
        yearRange = (today.year - 100)..today.year,
    )
    DatePickerDialog(
        onDismissRequest = onDismiss,
        confirmButton = {
            TextButton(onClick = {
                pickerState.selectedDateMillis?.let { ms ->
                    onPicked(Instant.ofEpochMilli(ms).atZone(ZoneOffset.UTC).toLocalDate())
                }
                onDismiss()
            }) { Text("OK") }
        },
        dismissButton = { TextButton(onClick = onDismiss) { Text("Cancel") } },
    ) {
        DatePicker(state = pickerState)
    }
}
