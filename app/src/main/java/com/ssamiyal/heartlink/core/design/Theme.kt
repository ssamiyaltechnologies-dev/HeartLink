package com.ssamiyal.heartlink.core.design

import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.darkColorScheme
import androidx.compose.runtime.Composable
import androidx.compose.ui.graphics.Color

// HeartLink is dark-first by design; dynamic color is intentionally off so the brand stays consistent.
private val HeartLinkColors = darkColorScheme(
    primary = Coral,
    onPrimary = Color.White,
    primaryContainer = CoralDeep,
    onPrimaryContainer = Color.White,
    secondary = Gold,
    onSecondary = Plum950,
    secondaryContainer = Plum700,
    onSecondaryContainer = Gold,
    tertiary = CoralGlow,
    background = Plum900,
    onBackground = Cream,
    surface = Plum800,
    onSurface = Cream,
    surfaceVariant = Plum700,
    onSurfaceVariant = PlumMist,
    surfaceContainerHighest = Plum700,
    outline = Plum500,
    outlineVariant = Plum700,
    error = ErrorSoft,
    onError = Plum950,
)

@Composable
fun HeartLinkTheme(content: @Composable () -> Unit) {
    MaterialTheme(
        colorScheme = HeartLinkColors,
        typography = Typography,
        content = content,
    )
}
