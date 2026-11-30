package com.ssamiyal.heartlink

import android.graphics.Color
import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.activity.SystemBarStyle
import androidx.activity.compose.setContent
import androidx.activity.enableEdgeToEdge
import com.ssamiyal.heartlink.core.design.HeartLinkTheme
import com.ssamiyal.heartlink.core.navigation.FirebaseNotConfiguredScreen
import com.ssamiyal.heartlink.core.navigation.HeartLinkRoot

class MainActivity : ComponentActivity() {
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        // The UI is always dark, so system bar icons must always be light.
        enableEdgeToEdge(
            statusBarStyle = SystemBarStyle.dark(Color.TRANSPARENT),
            navigationBarStyle = SystemBarStyle.dark(Color.TRANSPARENT),
        )
        val firebaseReady = (application as HeartLinkApp).container != null
        setContent {
            HeartLinkTheme {
                if (firebaseReady) HeartLinkRoot() else FirebaseNotConfiguredScreen()
            }
        }
    }
}
