package com.ssamiyal.heartlink.core.common

import androidx.compose.runtime.Composable
import androidx.compose.ui.platform.LocalContext
import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewmodel.compose.viewModel
import com.ssamiyal.heartlink.AppContainer
import com.ssamiyal.heartlink.HeartLinkApp

/** Creates a ViewModel with dependencies from the app container. Only call once Firebase is configured. */
@Composable
inline fun <reified VM : ViewModel> appViewModel(
    key: String? = null,
    crossinline create: (AppContainer) -> VM,
): VM {
    val container = checkNotNull((LocalContext.current.applicationContext as HeartLinkApp).container)
    return viewModel(key = key, initializer = { create(container) })
}
