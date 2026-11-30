package com.ssamiyal.heartlink.feature.auth

import androidx.activity.compose.BackHandler
import androidx.activity.compose.LocalActivity
import androidx.compose.animation.AnimatedContent
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.ColumnScope
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.imePadding
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.text.KeyboardActions
import androidx.compose.foundation.text.KeyboardOptions
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.Checkbox
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.text.input.ImeAction
import androidx.compose.ui.text.input.KeyboardType
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.lifecycle.compose.collectAsStateWithLifecycle
import com.ssamiyal.heartlink.core.common.PhoneNumbers
import com.ssamiyal.heartlink.core.common.appViewModel
import com.ssamiyal.heartlink.core.design.BrandBackground
import com.ssamiyal.heartlink.core.design.BrandWordmark
import com.ssamiyal.heartlink.core.design.ErrorText
import com.ssamiyal.heartlink.core.design.Gold
import com.ssamiyal.heartlink.core.design.PlumMist
import com.ssamiyal.heartlink.core.design.PrimaryButton
import com.ssamiyal.heartlink.core.design.SecondaryButton

/** Welcome → phone → OTP. Leaves this flow automatically once Firebase reports a signed-in user. */
@Composable
fun AuthFlow() {
    val vm = appViewModel { AuthViewModel(it.authRepository) }
    val state by vm.state.collectAsStateWithLifecycle()
    val activity = LocalActivity.current
    val context = LocalContext.current

    BackHandler(enabled = state.step != AuthStep.WELCOME) { vm.back() }

    BrandBackground {
        AnimatedContent(targetState = state.step, label = "auth-step") { step ->
            when (step) {
                AuthStep.WELCOME -> WelcomeScreen(
                    state = state,
                    onAdultChange = vm::setAdultConfirmed,
                    onTermsChange = vm::setTermsAccepted,
                    onPhone = vm::goToPhone,
                    onGoogle = { vm.signInWithGoogle(context) },
                )
                AuthStep.PHONE -> PhoneScreen(
                    state = state,
                    onCountryCodeChange = vm::setCountryCode,
                    onNumberChange = vm::setPhoneNumber,
                    onSend = { activity?.let(vm::sendCode) },
                    onBack = vm::back,
                )
                AuthStep.CODE -> CodeScreen(
                    state = state,
                    onCodeChange = vm::setCode,
                    onVerify = vm::verifyCode,
                    onResend = { activity?.let(vm::resendCode) },
                    onChangeNumber = vm::back,
                )
            }
        }
    }
}

@Composable
private fun AuthColumn(content: @Composable ColumnScope.() -> Unit) {
    Column(
        modifier = Modifier
            .fillMaxSize()
            .imePadding()
            .verticalScroll(rememberScrollState())
            .padding(horizontal = 24.dp, vertical = 32.dp),
        verticalArrangement = Arrangement.spacedBy(16.dp),
        content = content,
    )
}

@Composable
private fun WelcomeScreen(
    state: AuthUiState,
    onAdultChange: (Boolean) -> Unit,
    onTermsChange: (Boolean) -> Unit,
    onPhone: () -> Unit,
    onGoogle: () -> Unit,
) {
    AuthColumn {
        Spacer(Modifier.height(48.dp))
        BrandWordmark()
        Text(
            "Real connections,\nbuilt on intent.",
            style = MaterialTheme.typography.headlineMedium,
            color = MaterialTheme.colorScheme.onBackground,
        )
        Text(
            "For adults looking for something serious. Messages open only when interest is mutual.",
            color = PlumMist,
        )
        Spacer(Modifier.height(24.dp))

        ConsentRow(
            checked = state.adultConfirmed,
            onCheckedChange = onAdultChange,
            text = "I confirm I am 18 years of age or older",
        )
        ConsentRow(
            checked = state.termsAccepted,
            onCheckedChange = onTermsChange,
            text = "I agree to the Terms of Service, Community Standards and Privacy Policy",
        )
        if (!state.consentGiven) {
            Text("Both confirmations are required to continue.", color = Gold, fontSize = 13.sp)
        }

        Spacer(Modifier.height(8.dp))
        PrimaryButton("Continue with phone", onClick = onPhone, enabled = state.consentGiven)
        SecondaryButton(
            "Continue with Google",
            onClick = onGoogle,
            enabled = state.consentGiven,
            loading = state.googleBusy,
        )
        ErrorText(state.error)
    }
}

@Composable
private fun ConsentRow(checked: Boolean, onCheckedChange: (Boolean) -> Unit, text: String) {
    Row(verticalAlignment = Alignment.CenterVertically) {
        Checkbox(checked = checked, onCheckedChange = onCheckedChange)
        Text(text, color = MaterialTheme.colorScheme.onBackground, style = MaterialTheme.typography.bodyMedium)
    }
}

@Composable
private fun PhoneScreen(
    state: AuthUiState,
    onCountryCodeChange: (String) -> Unit,
    onNumberChange: (String) -> Unit,
    onSend: () -> Unit,
    onBack: () -> Unit,
) {
    AuthColumn {
        TextButton(onClick = onBack) { Text("‹ Back") }
        Text("What's your number?", style = MaterialTheme.typography.headlineMedium)
        Text("We'll text you a 6-digit code. Your number is never shown on your profile.", color = PlumMist)
        Row(horizontalArrangement = Arrangement.spacedBy(12.dp)) {
            OutlinedTextField(
                value = state.countryCode,
                onValueChange = onCountryCodeChange,
                label = { Text("Code") },
                singleLine = true,
                keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.Phone),
                modifier = Modifier.width(96.dp),
            )
            OutlinedTextField(
                value = state.phoneNumber,
                onValueChange = onNumberChange,
                label = { Text("Mobile number") },
                singleLine = true,
                keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.Phone, imeAction = ImeAction.Done),
                keyboardActions = KeyboardActions(onDone = { onSend() }),
                modifier = Modifier.weight(1f),
            )
        }
        ErrorText(state.error)
        PrimaryButton(
            "Send code",
            onClick = onSend,
            enabled = PhoneNumbers.toE164(state.countryCode, state.phoneNumber) != null,
            loading = state.sending,
        )
    }
}

@Composable
private fun CodeScreen(
    state: AuthUiState,
    onCodeChange: (String) -> Unit,
    onVerify: () -> Unit,
    onResend: () -> Unit,
    onChangeNumber: () -> Unit,
) {
    AuthColumn {
        TextButton(onClick = onChangeNumber) { Text("‹ Change number") }
        Text("Enter your code", style = MaterialTheme.typography.headlineMedium)
        Text("Sent to ${state.sentTo?.let(PhoneNumbers::masked).orEmpty()}", color = PlumMist)
        OutlinedTextField(
            value = state.code,
            onValueChange = onCodeChange,
            placeholder = { Text("••••••") },
            singleLine = true,
            textStyle = MaterialTheme.typography.headlineMedium.copy(letterSpacing = 8.sp, textAlign = TextAlign.Center),
            keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.NumberPassword, imeAction = ImeAction.Done),
            keyboardActions = KeyboardActions(onDone = { onVerify() }),
            modifier = Modifier.fillMaxWidth(),
        )
        ErrorText(state.error)
        PrimaryButton(
            "Verify",
            onClick = onVerify,
            enabled = state.code.length == AuthViewModel.OTP_LENGTH,
            loading = state.verifying,
        )
        TextButton(
            onClick = onResend,
            enabled = state.resendSeconds == 0 && !state.sending,
            modifier = Modifier.align(Alignment.CenterHorizontally),
        ) {
            Text(if (state.resendSeconds > 0) "Resend code in ${state.resendSeconds}s" else "Resend code")
        }
    }
}
