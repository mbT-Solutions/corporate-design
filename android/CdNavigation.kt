// Generated from templates/CdNavigation.kt by generate.py. Do not edit.
package de.madebytimo.corporatedesign

import androidx.compose.foundation.layout.Box
import androidx.compose.material3.FloatingActionButton
import androidx.compose.material3.IconButton
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.NavigationBar
import androidx.compose.material3.NavigationBarItem
import androidx.compose.material3.NavigationBarItemDefaults
import androidx.compose.material3.NavigationRail
import androidx.compose.material3.NavigationRailItem
import androidx.compose.material3.NavigationRailItemDefaults
import androidx.compose.material3.PrimaryTabRow
import androidx.compose.material3.Tab
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.key
import androidx.compose.ui.Modifier
import androidx.compose.ui.semantics.clearAndSetSemantics
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.semantics

/** Give each destination a unique key and a localized label. The icon is decorative. */
data class CdDestination(
    val key: String,
    val label: String,
    val icon: @Composable () -> Unit,
)

@Composable
private fun DecorativeIcon(icon: @Composable () -> Unit) {
    Box(modifier = Modifier.clearAndSetSemantics {}) { icon() }
}

@Composable
fun CdNavigationBar(
    destinations: List<CdDestination>,
    selectedKey: String,
    onSelect: (String) -> Unit,
    modifier: Modifier = Modifier,
) {
    val scheme = MaterialTheme.colorScheme
    NavigationBar(modifier = modifier) {
        destinations.forEach { destination ->
            key(destination.key) {
                NavigationBarItem(
                    selected = destination.key == selectedKey,
                    onClick = { onSelect(destination.key) },
                    icon = { DecorativeIcon(destination.icon) },
                    label = { Text(destination.label) },
                    colors = NavigationBarItemDefaults.colors(
                        indicatorColor = scheme.tertiary,
                        selectedIconColor = scheme.onTertiary,
                        selectedTextColor = scheme.onSurface,
                        unselectedTextColor = scheme.onSurfaceVariant,
                    ),
                )
            }
        }
    }
}

@Composable
fun CdNavigationRail(
    destinations: List<CdDestination>,
    selectedKey: String,
    onSelect: (String) -> Unit,
    modifier: Modifier = Modifier,
) {
    val scheme = MaterialTheme.colorScheme
    NavigationRail(modifier = modifier) {
        destinations.forEach { destination ->
            key(destination.key) {
                NavigationRailItem(
                    selected = destination.key == selectedKey,
                    onClick = { onSelect(destination.key) },
                    icon = { DecorativeIcon(destination.icon) },
                    label = { Text(destination.label) },
                    colors = NavigationRailItemDefaults.colors(
                        indicatorColor = scheme.tertiary,
                        selectedIconColor = scheme.onTertiary,
                        selectedTextColor = scheme.onSurface,
                        unselectedTextColor = scheme.onSurfaceVariant,
                    ),
                )
            }
        }
    }
}

@Composable
fun CdTabs(
    labels: List<String>,
    selectedIndex: Int,
    onSelect: (Int) -> Unit,
    modifier: Modifier = Modifier,
) {
    require(selectedIndex in labels.indices) { "selectedIndex must identify a tab" }
    PrimaryTabRow(selectedTabIndex = selectedIndex, modifier = modifier) {
        labels.forEachIndexed { index, label ->
            Tab(
                selected = index == selectedIndex,
                onClick = { onSelect(index) },
                text = { Text(label) },
            )
        }
    }
}

@Composable
fun CdIconButton(
    label: String,
    onClick: () -> Unit,
    modifier: Modifier = Modifier,
    enabled: Boolean = true,
    icon: @Composable () -> Unit,
) {
    IconButton(
        onClick = onClick,
        modifier = modifier.semantics { contentDescription = label },
        enabled = enabled,
    ) { DecorativeIcon(icon) }
}

/** Set [primary] only when this is the view's sole primary action. */
@Composable
fun CdFloatingActionButton(
    label: String,
    onClick: () -> Unit,
    modifier: Modifier = Modifier,
    primary: Boolean = false,
    icon: @Composable () -> Unit,
) {
    val scheme = MaterialTheme.colorScheme
    FloatingActionButton(
        onClick = onClick,
        modifier = modifier.semantics { contentDescription = label },
        containerColor = if (primary) scheme.tertiary else scheme.primary,
        contentColor = if (primary) scheme.onTertiary else scheme.onPrimary,
    ) { DecorativeIcon(icon) }
}

@Composable
fun CdThemeToggle(
    nextModeLabel: String,
    onToggle: () -> Unit,
    modifier: Modifier = Modifier,
    enabled: Boolean = true,
) {
    CdButton(
        onClick = onToggle,
        modifier = modifier,
        priority = CdActionPriority.Neutral,
        enabled = enabled,
    ) { Text(nextModeLabel) }
}
