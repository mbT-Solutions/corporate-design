// Generated from templates/CdComponents.kt by generate.py. Do not edit.
package de.madebytimo.corporatedesign

import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.selection.toggleable
import androidx.compose.material3.ExperimentalMaterial3Api
import androidx.compose.material3.FilterChip
import androidx.compose.material3.FilterChipDefaults
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.PlainTooltip
import androidx.compose.material3.Slider
import androidx.compose.material3.SliderDefaults
import androidx.compose.material3.Snackbar
import androidx.compose.material3.SnackbarHost
import androidx.compose.material3.SnackbarHostState
import androidx.compose.material3.Switch
import androidx.compose.material3.SwitchDefaults
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.material3.TooltipAnchorPosition
import androidx.compose.material3.TooltipBox
import androidx.compose.material3.TooltipDefaults
import androidx.compose.material3.TooltipState
import androidx.compose.runtime.Composable
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.semantics.Role
import androidx.compose.ui.semantics.clearAndSetSemantics
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.semantics.stateDescription
import androidx.compose.ui.text.SpanStyle
import androidx.compose.ui.text.TextLinkStyles
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextDecoration
import androidx.compose.ui.unit.dp
import kotlinx.coroutines.launch

@Composable
fun CdSwitch(
    label: String,
    checked: Boolean,
    onCheckedChange: (Boolean) -> Unit,
    modifier: Modifier = Modifier,
    enabled: Boolean = true,
) {
    val scheme = MaterialTheme.colorScheme
    Row(
        modifier = modifier.toggleable(
            value = checked,
            enabled = enabled,
            role = Role.Switch,
            onValueChange = onCheckedChange,
        ).heightIn(min = 48.dp),
        horizontalArrangement = Arrangement.spacedBy(12.dp),
        verticalAlignment = Alignment.CenterVertically,
    ) {
        Text(label, modifier = Modifier.weight(1f, fill = false))
        Switch(
            checked = checked,
            onCheckedChange = null,
            enabled = enabled,
            colors = SwitchDefaults.colors(
                checkedTrackColor = scheme.primary,
                checkedThumbColor = scheme.onPrimary,
            ),
        )
    }
}

/** Pass a localized [valueLabel] for the current value, including units when relevant. */
@Composable
fun CdSlider(
    label: String,
    value: Float,
    valueLabel: String,
    onValueChange: (Float) -> Unit,
    modifier: Modifier = Modifier,
    enabled: Boolean = true,
    valueRange: ClosedFloatingPointRange<Float> = 0f..1f,
    steps: Int = 0,
) {
    val primary = MaterialTheme.colorScheme.primary
    Column(modifier) {
        Text("$label: $valueLabel", modifier = Modifier.clearAndSetSemantics {})
        Slider(
            value = value,
            onValueChange = onValueChange,
            modifier = Modifier.semantics {
                contentDescription = label
                stateDescription = valueLabel
            },
            enabled = enabled,
            valueRange = valueRange,
            steps = steps,
            colors = SliderDefaults.colors(thumbColor = primary, activeTrackColor = primary),
        )
    }
}

@Composable
fun CdFilterChip(
    label: String,
    selected: Boolean,
    onClick: () -> Unit,
    modifier: Modifier = Modifier,
    enabled: Boolean = true,
) {
    val scheme = MaterialTheme.colorScheme
    FilterChip(
        selected = selected,
        onClick = onClick,
        modifier = modifier,
        enabled = enabled,
        label = { Text(label) },
        leadingIcon = if (selected) {
            { Text("✓", modifier = Modifier.clearAndSetSemantics {}) }
        } else null,
        colors = FilterChipDefaults.filterChipColors(
            selectedContainerColor = scheme.tertiaryContainer,
            selectedLabelColor = scheme.onTertiaryContainer,
            selectedLeadingIconColor = scheme.onTertiaryContainer,
        ),
    )
}

@Composable
fun CdSnackbarHost(hostState: SnackbarHostState, modifier: Modifier = Modifier) {
    val scheme = MaterialTheme.colorScheme
    SnackbarHost(hostState = hostState, modifier = modifier) { data ->
        Snackbar(
            snackbarData = data,
            containerColor = scheme.inverseSurface,
            contentColor = scheme.inverseOnSurface,
            actionColor = scheme.inverseOnSurface,
            actionContentColor = scheme.inverseOnSurface,
            dismissActionContentColor = scheme.inversePrimary,
        )
    }
}

/** Supplemental help only. Keep required instructions visible next to the relevant control. */
@ExperimentalMaterial3Api
@Composable
fun CdTooltip(
    label: String,
    text: String,
    state: TooltipState,
    modifier: Modifier = Modifier,
) {
    val scheme = MaterialTheme.colorScheme
    val scope = rememberCoroutineScope()
    TooltipBox(
        positionProvider = TooltipDefaults.rememberTooltipPositionProvider(
            TooltipAnchorPosition.Above,
        ),
        tooltip = {
            PlainTooltip(
                containerColor = scheme.inverseSurface,
                contentColor = scheme.inverseOnSurface,
            ) { Text(text) }
        },
        state = state,
        modifier = modifier,
        focusable = false,
    ) {
        TextButton(onClick = { scope.launch { state.show() } }) { Text(label) }
    }
}

@Composable
fun cdTextLinkStyles(): TextLinkStyles {
    val colors = cdSemanticColors()
    return TextLinkStyles(
        style = SpanStyle(color = colors.link, textDecoration = TextDecoration.Underline),
        hoveredStyle = SpanStyle(color = colors.linkHover),
        focusedStyle = SpanStyle(color = colors.linkHover, fontWeight = FontWeight.Bold),
    )
}
