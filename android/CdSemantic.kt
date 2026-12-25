package de.madebytimo.corporatedesign

import androidx.compose.runtime.Composable
import androidx.compose.runtime.staticCompositionLocalOf
import androidx.compose.ui.graphics.Color

// generated from tokens.json by generate.py
// status/link colors live outside the m3 ColorScheme; pick per mode
private val successLight = Color(0xFF256E43)
private val successDark = Color(0xFF5BE38A)
private val onSuccessLight = Color(0xFFF1F0EA)
private val onSuccessDark = Color(0xFF0F2A19)
private val successContainerLight = Color(0xFFD9EDE0)
private val successContainerDark = Color(0xFF0E4A2A)
private val onSuccessContainerLight = Color(0xFF1E5330)
private val onSuccessContainerDark = Color(0xFF86EFAC)
private val warningLight = Color(0xFF8A5A00)
private val warningDark = Color(0xFFFFC53D)
private val onWarningLight = Color(0xFFF1F0EA)
private val onWarningDark = Color(0xFF2E2000)
private val warningContainerLight = Color(0xFFF7ECD0)
private val warningContainerDark = Color(0xFF4D3800)
private val onWarningContainerLight = Color(0xFF5C3F00)
private val onWarningContainerDark = Color(0xFFFFD166)
private val infoLight = Color(0xFF005387)
private val infoDark = Color(0xFF5AC8FA)
private val onInfoLight = Color(0xFFF1F0EA)
private val onInfoDark = Color(0xFF092434)
private val infoContainerLight = Color(0xFFE4EFF7)
private val infoContainerDark = Color(0xFF083754)
private val onInfoContainerLight = Color(0xFF083754)
private val onInfoContainerDark = Color(0xFF7DD3FC)
private val linkLight = Color(0xFF954216)
private val linkDark = Color(0xFFFF8A3D)
private val linkHoverLight = Color(0xFF723615)
private val linkHoverDark = Color(0xFFEBBEA5)

data class CdSemanticColors(
    val success: Color,
    val onSuccess: Color,
    val successContainer: Color,
    val onSuccessContainer: Color,
    val warning: Color,
    val onWarning: Color,
    val warningContainer: Color,
    val onWarningContainer: Color,
    val info: Color,
    val onInfo: Color,
    val infoContainer: Color,
    val onInfoContainer: Color,
    val link: Color,
    val linkHover: Color,
)

val CdSemanticColorsLight = CdSemanticColors(
    success = successLight,
    onSuccess = onSuccessLight,
    successContainer = successContainerLight,
    onSuccessContainer = onSuccessContainerLight,
    warning = warningLight,
    onWarning = onWarningLight,
    warningContainer = warningContainerLight,
    onWarningContainer = onWarningContainerLight,
    info = infoLight,
    onInfo = onInfoLight,
    infoContainer = infoContainerLight,
    onInfoContainer = onInfoContainerLight,
    link = linkLight,
    linkHover = linkHoverLight,
)

val CdSemanticColorsDark = CdSemanticColors(
    success = successDark,
    onSuccess = onSuccessDark,
    successContainer = successContainerDark,
    onSuccessContainer = onSuccessContainerDark,
    warning = warningDark,
    onWarning = onWarningDark,
    warningContainer = warningContainerDark,
    onWarningContainer = onWarningContainerDark,
    info = infoDark,
    onInfo = onInfoDark,
    infoContainer = infoContainerDark,
    onInfoContainer = onInfoContainerDark,
    link = linkDark,
    linkHover = linkHoverDark,
)

val LocalCdSemanticColors = staticCompositionLocalOf { CdSemanticColorsLight }

@Composable
fun cdSemanticColors(darkTheme: Boolean? = null): CdSemanticColors =
    when (darkTheme) {
        true -> CdSemanticColorsDark
        false -> CdSemanticColorsLight
        null -> LocalCdSemanticColors.current
    }

