// Generated from templates/CdForms.kt by generate.py. Do not edit.
package de.madebytimo.corporatedesign

import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.ColumnScope
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.selection.selectable
import androidx.compose.foundation.selection.selectableGroup
import androidx.compose.foundation.selection.toggleable
import androidx.compose.foundation.text.KeyboardOptions
import androidx.compose.material3.Checkbox
import androidx.compose.material3.DatePicker
import androidx.compose.material3.DatePickerState
import androidx.compose.material3.DropdownMenu
import androidx.compose.material3.DropdownMenuItem
import androidx.compose.material3.ExperimentalMaterial3Api
import androidx.compose.material3.ExposedDropdownMenuAnchorType
import androidx.compose.material3.ExposedDropdownMenuBox
import androidx.compose.material3.ExposedDropdownMenuDefaults
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.RadioButton
import androidx.compose.material3.SearchBar
import androidx.compose.material3.SearchBarDefaults
import androidx.compose.material3.SegmentedButton
import androidx.compose.material3.SegmentedButtonDefaults
import androidx.compose.material3.SingleChoiceSegmentedButtonRow
import androidx.compose.material3.Text
import androidx.compose.material3.TimePicker
import androidx.compose.material3.TimePickerState
import androidx.compose.runtime.Composable
import androidx.compose.runtime.key
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.semantics.Role
import androidx.compose.ui.semantics.clearAndSetSemantics
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.error
import androidx.compose.ui.semantics.selected
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.text.input.VisualTransformation
import androidx.compose.ui.unit.dp

/** Use a unique, stable key independent of the localized label. */
data class CdOption(val key: String, val label: String)

@Composable
fun CdTextField(
    label: String,
    value: String,
    onValueChange: (String) -> Unit,
    modifier: Modifier = Modifier,
    enabled: Boolean = true,
    readOnly: Boolean = false,
    supportingText: String? = null,
    errorText: String? = null,
    keyboardOptions: KeyboardOptions = KeyboardOptions.Default,
    visualTransformation: VisualTransformation = VisualTransformation.None,
) {
    val detail = errorText ?: supportingText
    OutlinedTextField(
        value = value,
        onValueChange = onValueChange,
        modifier = if (errorText == null) modifier else modifier.semantics { error(errorText) },
        label = { Text(label) },
        enabled = enabled,
        readOnly = readOnly,
        supportingText = if (detail != null) {
            { Text(detail) }
        } else null,
        isError = errorText != null,
        keyboardOptions = keyboardOptions,
        visualTransformation = visualTransformation,
    )
}

@Composable
fun CdCheckbox(
    label: String,
    checked: Boolean,
    onCheckedChange: (Boolean) -> Unit,
    modifier: Modifier = Modifier,
    enabled: Boolean = true,
) {
    Row(
        modifier = modifier.toggleable(
            value = checked,
            enabled = enabled,
            role = Role.Checkbox,
            onValueChange = onCheckedChange,
        ).heightIn(min = 48.dp),
        horizontalArrangement = Arrangement.spacedBy(12.dp),
        verticalAlignment = Alignment.CenterVertically,
    ) {
        Checkbox(checked = checked, onCheckedChange = null, enabled = enabled)
        Text(label)
    }
}

@Composable
fun CdRadioButton(
    label: String,
    selected: Boolean,
    onClick: () -> Unit,
    modifier: Modifier = Modifier,
    enabled: Boolean = true,
) {
    Row(
        modifier = modifier.selectable(
            selected = selected,
            enabled = enabled,
            role = Role.RadioButton,
            onClick = onClick,
        ).heightIn(min = 48.dp),
        horizontalArrangement = Arrangement.spacedBy(12.dp),
        verticalAlignment = Alignment.CenterVertically,
    ) {
        RadioButton(selected = selected, onClick = null, enabled = enabled)
        Text(label)
    }
}

@Composable
fun CdRadioGroup(
    options: List<CdOption>,
    selectedKey: String?,
    onSelect: (String) -> Unit,
    modifier: Modifier = Modifier,
    enabled: Boolean = true,
) {
    Column(modifier.selectableGroup()) {
        options.forEach { option ->
            key(option.key) {
                CdRadioButton(
                    label = option.label,
                    selected = option.key == selectedKey,
                    onClick = { onSelect(option.key) },
                    enabled = enabled,
                )
            }
        }
    }
}

@Composable
fun CdDropdownMenu(
    label: String,
    actions: List<CdOption>,
    expanded: Boolean,
    onExpandedChange: (Boolean) -> Unit,
    onAction: (String) -> Unit,
    modifier: Modifier = Modifier,
    enabled: Boolean = true,
) {
    Box(modifier) {
        CdButton(
            onClick = { onExpandedChange(true) },
            priority = CdActionPriority.Neutral,
            enabled = enabled,
        ) { Text(label) }
        DropdownMenu(
            expanded = enabled && expanded,
            onDismissRequest = { onExpandedChange(false) },
        ) {
            actions.forEach { action ->
                key(action.key) {
                    DropdownMenuItem(
                        text = { Text(action.label) },
                        enabled = enabled,
                        onClick = {
                            onExpandedChange(false)
                            onAction(action.key)
                        },
                    )
                }
            }
        }
    }
}

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun CdSelect(
    label: String,
    options: List<CdOption>,
    selectedKey: String?,
    onSelect: (String) -> Unit,
    expanded: Boolean,
    onExpandedChange: (Boolean) -> Unit,
    modifier: Modifier = Modifier,
    enabled: Boolean = true,
) {
    val open = enabled && expanded
    ExposedDropdownMenuBox(
        expanded = open,
        onExpandedChange = { if (enabled) onExpandedChange(it) },
        modifier = modifier,
    ) {
        OutlinedTextField(
            value = options.firstOrNull { it.key == selectedKey }?.label.orEmpty(),
            onValueChange = {},
            modifier = Modifier.menuAnchor(
                ExposedDropdownMenuAnchorType.PrimaryNotEditable,
                enabled = enabled,
            ),
            readOnly = true,
            enabled = enabled,
            label = { Text(label) },
            trailingIcon = { ExposedDropdownMenuDefaults.TrailingIcon(expanded = open) },
        )
        ExposedDropdownMenu(
            expanded = open,
            onDismissRequest = { onExpandedChange(false) },
        ) {
            options.forEach { option ->
                key(option.key) {
                    DropdownMenuItem(
                        text = { Text(option.label) },
                        modifier = Modifier.semantics { selected = option.key == selectedKey },
                        enabled = enabled,
                        onClick = {
                            onExpandedChange(false)
                            onSelect(option.key)
                        },
                    )
                }
            }
        }
    }
}

@Composable
fun CdDatePicker(state: DatePickerState, modifier: Modifier = Modifier) {
    DatePicker(state = state, modifier = modifier)
}

@ExperimentalMaterial3Api
@Composable
fun CdTimePicker(state: TimePickerState, modifier: Modifier = Modifier) {
    TimePicker(state = state, modifier = modifier)
}

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun CdSearchBar(
    label: String,
    query: String,
    onQueryChange: (String) -> Unit,
    onSearch: (String) -> Unit,
    expanded: Boolean,
    onExpandedChange: (Boolean) -> Unit,
    modifier: Modifier = Modifier,
    enabled: Boolean = true,
    results: @Composable ColumnScope.() -> Unit,
) {
    val open = enabled && expanded
    val changeExpansion: (Boolean) -> Unit = { if (enabled) onExpandedChange(it) }
    SearchBar(
        inputField = {
            SearchBarDefaults.InputField(
                query = query,
                onQueryChange = onQueryChange,
                onSearch = onSearch,
                expanded = open,
                onExpandedChange = changeExpansion,
                modifier = Modifier.semantics { contentDescription = label },
                enabled = enabled,
                placeholder = { Text(label, modifier = Modifier.clearAndSetSemantics {}) },
            )
        },
        expanded = open,
        onExpandedChange = changeExpansion,
        modifier = modifier,
        content = results,
    )
}

@Composable
fun CdSegmentedButtons(
    options: List<CdOption>,
    selectedKey: String,
    onSelect: (String) -> Unit,
    modifier: Modifier = Modifier,
    enabled: Boolean = true,
) {
    SingleChoiceSegmentedButtonRow(modifier) {
        options.forEachIndexed { index, option ->
            key(option.key) {
                SegmentedButton(
                    selected = option.key == selectedKey,
                    onClick = { onSelect(option.key) },
                    shape = SegmentedButtonDefaults.itemShape(index, options.size),
                    enabled = enabled,
                    label = { Text(option.label) },
                )
            }
        }
    }
}
