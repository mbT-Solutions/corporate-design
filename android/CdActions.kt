// Generated from templates/CdActions.kt by generate.py. Do not edit.
package de.madebytimo.corporatedesign

import androidx.compose.foundation.layout.BoxWithConstraints
import androidx.compose.foundation.layout.RowScope
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedButton
import androidx.compose.runtime.Composable
import androidx.compose.runtime.key
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.ui.Modifier
import androidx.compose.ui.layout.Layout
import androidx.compose.ui.unit.constrainHeight
import androidx.compose.ui.unit.constrainWidth
import androidx.compose.ui.unit.dp

enum class CdActionPriority { Primary, Secondary, Neutral }

@Composable
fun CdButton(
    onClick: () -> Unit,
    modifier: Modifier = Modifier,
    priority: CdActionPriority = CdActionPriority.Secondary,
    enabled: Boolean = true,
    content: @Composable RowScope.() -> Unit,
) {
    val scheme = MaterialTheme.colorScheme
    if (priority == CdActionPriority.Neutral) {
        OutlinedButton(
            onClick = onClick,
            modifier = modifier,
            enabled = enabled,
            colors = ButtonDefaults.outlinedButtonColors(contentColor = scheme.primary),
            content = content,
        )
        return
    }

    val primary = priority == CdActionPriority.Primary
    Button(
        onClick = onClick,
        modifier = modifier,
        enabled = enabled,
        colors = ButtonDefaults.buttonColors(
            containerColor = if (primary) scheme.tertiary else scheme.primary,
            contentColor = if (primary) scheme.onTertiary else scheme.onPrimary,
        ),
        content = content,
    )
}

/** Supply one matching CdButton per slot. Missing priorities take no space. */
@Composable
fun CdActionGroup(
    modifier: Modifier = Modifier,
    neutral: (@Composable () -> Unit)? = null,
    secondary: (@Composable () -> Unit)? = null,
    primary: (@Composable () -> Unit)? = null,
) {
    BoxWithConstraints(modifier) {
        // A scrolling parent already gives us unbounded height. Otherwise let the full
        // stack scroll inside the available space rather than clipping the last action.
        val viewport = if (constraints.hasBoundedHeight) {
            Modifier.verticalScroll(rememberScrollState())
        } else {
            Modifier
        }
        ActionLayout(viewport.fillMaxWidth(), listOf(neutral, secondary, primary))
    }
}

@Composable
private fun ActionLayout(
    modifier: Modifier,
    actions: List<(@Composable () -> Unit)?>,
) {
    val row = remember { mutableStateOf(false) }
    val inRow = row.value
    Layout(
        modifier = modifier,
        content = {
            val order = if (inRow) actions.indices else actions.indices.reversed()
            for (index in order) {
                val action = actions[index] ?: continue
                key(index) { action() }
            }
        },
    ) { children, constraints ->
        // Measure each button independently so the decision doesn't depend on current order.
        val loose = constraints.copy(minWidth = 0, minHeight = 0)
        val buttons = children.map { it.measure(loose) }
        val gap = 12.dp.roundToPx()
        val gaps = gap * (buttons.size - 1).coerceAtLeast(0)
        val rowWidth = buttons.sumOf { it.width } + gaps
        val fits = rowWidth <= constraints.maxWidth
        val width = constraints.constrainWidth(rowWidth)
        val height = if (fits) {
            buttons.maxOfOrNull { it.height } ?: 0
        } else {
            buttons.sumOf { it.height } + gaps
        }

        layout(width, constraints.constrainHeight(height)) {
            // Place correctly now and move the keyed children for keyboard traversal.
            row.value = fits
            val ordered = if (fits == inRow) buttons else buttons.asReversed()
            var x = width - rowWidth
            var y = 0
            for (button in ordered) {
                if (fits) {
                    button.placeRelative(x, (height - button.height) / 2)
                    x += button.width + gap
                } else {
                    button.placeRelative(width - button.width, y)
                    y += button.height + gap
                }
            }
        }
    }
}
