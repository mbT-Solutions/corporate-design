// Generated from templates/CdFeedback.kt by generate.py. Do not edit.
package de.madebytimo.corporatedesign

import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.ColumnScope
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.AlertDialog
import androidx.compose.material3.CardDefaults
import androidx.compose.material3.CircularProgressIndicator
import androidx.compose.material3.ExperimentalMaterial3Api
import androidx.compose.material3.LinearProgressIndicator
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.ModalBottomSheet
import androidx.compose.material3.OutlinedCard
import androidx.compose.material3.SheetState
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.semantics.LiveRegionMode
import androidx.compose.ui.semantics.clearAndSetSemantics
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.heading
import androidx.compose.ui.semantics.liveRegion
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.unit.dp

@Composable
fun CdCard(
    modifier: Modifier = Modifier,
    content: @Composable ColumnScope.() -> Unit,
) {
    val scheme = MaterialTheme.colorScheme
    OutlinedCard(
        modifier = modifier,
        colors = CardDefaults.outlinedCardColors(
            containerColor = scheme.surface,
            contentColor = scheme.onSurface,
        ),
        content = content,
    )
}

enum class CdStatus { Success, Warning, Error, Info }

@Composable
private fun StatusSurface(
    status: CdStatus,
    modifier: Modifier,
    badge: Boolean,
    content: @Composable () -> Unit,
) {
    val colors = cdSemanticColors()
    val scheme = MaterialTheme.colorScheme
    val (container, foreground) = when (status) {
        CdStatus.Success -> colors.successContainer to colors.onSuccessContainer
        CdStatus.Warning -> colors.warningContainer to colors.onWarningContainer
        CdStatus.Error -> scheme.errorContainer to scheme.onErrorContainer
        CdStatus.Info -> colors.infoContainer to colors.onInfoContainer
    }
    Surface(
        modifier = modifier,
        shape = if (badge) RoundedCornerShape(50) else MaterialTheme.shapes.medium,
        color = container,
        contentColor = foreground,
        content = content,
    )
}

/** Include the status in the localized [text], not just in the color. */
@Composable
fun CdBadge(status: CdStatus, text: String, modifier: Modifier = Modifier) {
    StatusSurface(status, modifier, badge = true) {
        Text(
            text = text,
            modifier = Modifier.padding(horizontal = 10.dp, vertical = 2.dp),
            style = MaterialTheme.typography.labelSmall,
        )
    }
}

/** Include the severity in [text]. Errors interrupt, other updates are polite. */
@Composable
fun CdAlert(status: CdStatus, text: String, modifier: Modifier = Modifier) {
    StatusSurface(status, modifier, badge = false) {
        Text(
            text = text,
            modifier = Modifier.padding(16.dp).semantics {
                liveRegion = if (status == CdStatus.Error) {
                    LiveRegionMode.Assertive
                } else {
                    LiveRegionMode.Polite
                }
            },
            style = MaterialTheme.typography.bodyMedium,
        )
    }
}

@Composable
fun CdDialog(
    title: String,
    closeLabel: String,
    onDismissRequest: () -> Unit,
    modifier: Modifier = Modifier,
    confirmButton: (@Composable () -> Unit)? = null,
    body: @Composable () -> Unit,
) {
    AlertDialog(
        onDismissRequest = onDismissRequest,
        modifier = modifier,
        title = { Text(title) },
        text = body,
        dismissButton = {
            CdButton(onClick = onDismissRequest, priority = CdActionPriority.Neutral) {
                Text(closeLabel)
            }
        },
        confirmButton = { confirmButton?.invoke() },
    )
}

@ExperimentalMaterial3Api
@Composable
fun CdModalBottomSheet(
    sheetState: SheetState,
    onDismissRequest: () -> Unit,
    modifier: Modifier = Modifier,
    content: @Composable ColumnScope.() -> Unit,
) {
    ModalBottomSheet(
        onDismissRequest = onDismissRequest,
        sheetState = sheetState,
        modifier = modifier,
        content = content,
    )
}

/** [progress] is a fraction from 0 to 1, or null when the total is unknown. */
@Composable
fun CdLinearProgressIndicator(
    label: String,
    modifier: Modifier = Modifier,
    progress: Float? = null,
) {
    val labeled = modifier.semantics { contentDescription = label }
    if (progress == null) {
        LinearProgressIndicator(modifier = labeled)
    } else {
        LinearProgressIndicator(progress = { progress.coerceIn(0f, 1f) }, modifier = labeled)
    }
}

/** [progress] is a fraction from 0 to 1, or null when the total is unknown. */
@Composable
fun CdCircularProgressIndicator(
    label: String,
    modifier: Modifier = Modifier,
    progress: Float? = null,
) {
    val labeled = modifier.semantics { contentDescription = label }
    if (progress == null) {
        CircularProgressIndicator(modifier = labeled)
    } else {
        CircularProgressIndicator(progress = { progress.coerceIn(0f, 1f) }, modifier = labeled)
    }
}

@Composable
fun CdLoadingState(label: String, modifier: Modifier = Modifier) {
    Row(
        modifier = modifier,
        horizontalArrangement = Arrangement.spacedBy(12.dp),
        verticalAlignment = Alignment.CenterVertically,
    ) {
        CdCircularProgressIndicator(
            label = label,
            modifier = Modifier.semantics { liveRegion = LiveRegionMode.Polite },
        )
        Text(label, modifier = Modifier.clearAndSetSemantics {})
    }
}

@Composable
fun CdEmptyState(
    title: String,
    modifier: Modifier = Modifier,
    description: String? = null,
    action: (@Composable () -> Unit)? = null,
) {
    Column(modifier = modifier, verticalArrangement = Arrangement.spacedBy(8.dp)) {
        Text(
            text = title,
            modifier = Modifier.semantics { heading() },
            style = MaterialTheme.typography.titleMedium,
        )
        if (description != null) Text(description)
        action?.invoke()
    }
}
