Modify the existing EcoTrace mobile app design to change the carbon-footprint questionnaire from a mandatory category-by-category survey into a flexible activity-based daily tracking flow.

IMPORTANT:
Do NOT redesign the entire application. Keep the existing EcoTrace visual identity, pastel pink and soft green color palette, rounded cards, illustrations, typography, bottom navigation and overall aesthetic.

The major change is to the questionnaire logic.

CURRENT PROBLEM:
The current flow forces every user to answer Transportation, Energy, Food and Waste questions even when those activities may not apply to that particular day.

NEW CONCEPT:
At the beginning of a daily footprint entry, let the user choose which activities they actually want to record.

Create a new screen called:

"Today's Activities"

Subtitle:
"What did you do today?"

Add a short explanation:
"Select the activities you want to include. You can skip anything that doesn't apply."

Show large selectable activity cards:

🚗 Transportation
"Did you travel today?"

⚡ Energy
"Electricity & cooking"

🍽 Food
"What did you eat today?"

♻️ Waste
"Did you produce or manage waste?"

Each card should have:

* An icon
* Activity name
* Short description
* Checkbox or selection indicator
* Clear selected and unselected states

SELECTED STATE:
Use the existing EcoTrace pink accent with a subtle pink background, pink border and checkmark.

UNSELECTED STATE:
Keep the card white/light with a subtle border.

Add a primary button at the bottom:

"Continue →"

The user should be able to select any combination of activities.

Examples:

Transportation + Food

Energy only

Transportation + Energy + Food

Food + Waste

All four categories

No categories

IMPORTANT:
The user must NOT be forced to select every category.

If the user did not travel that day, they should be able to leave Transportation unselected.

If the user did not have anything to record under Waste, they should be able to leave Waste unselected.

If the user does not want to record a particular category, they can skip it.

DYNAMIC QUESTIONNAIRE FLOW:

After the user taps Continue, only show the questionnaire screens for the activities they selected.

For example:

If they select:
Transportation + Food

Flow should be:

Today's Activities
↓
Transportation
↓
Food
↓
Calculate / Summary
↓
Results

If they select:
Energy only

Flow should be:

Today's Activities
↓
Energy
↓
Calculate / Summary
↓
Results

If they select:
Transportation + Energy + Waste

Flow should be:

Today's Activities
↓
Transportation
↓
Energy
↓
Waste
↓
Calculate / Summary
↓
Results

Do NOT show irrelevant questionnaire screens.

PROGRESS INDICATOR:
Change the existing fixed "Step 1 of 5", "Step 2 of 5" system.

Instead, make the progress indicator dynamic based on the activities selected.

For example, if three activities are selected:

"Step 1 of 3"
"Step 2 of 3"
"Step 3 of 3"

The progress bar should also adjust dynamically.

CATEGORY SKIPPING:
Allow users to go back to "Today's Activities" and change their selections.

If a category is removed, its questions should no longer appear in the current daily calculation.

If a category is added, its questions should appear in the flow.

DAILY TRACKING:
Make it clear that this flow represents activities for a specific day.

Add a date near the top:

"Today — 17 September"

Allow the user to change the date if appropriate.

Do not make the interface complicated.

RESULTS:
The Results screen should calculate the footprint ONLY from the categories selected for that day.

If Transportation was not selected:

* Do not calculate transportation emissions for that entry.
* Do not show Transportation as a contributor for that daily calculation.

If Waste was not selected:

* Do not calculate waste emissions for that entry.
* Do not show Waste as a contributor for that daily calculation.

The result breakdown should dynamically display only the categories included in the calculation.

IMPORTANT UX PRINCIPLE:
"Not selected" must NOT mean "the user forgot to answer."

It should mean:
"This activity was intentionally not included in today's calculation."

Do not show validation errors telling users that they must select every category.

EMPTY SELECTION:
If the user selects no activities, show a gentle message such as:

"Nothing to record today? That's okay."

Give them the option to:
"Finish for today"

or

"Select activities"

Do not force them to choose a category.

KEEP EXISTING SCREENS:
Reuse the existing Transportation, Energy, Food and Waste screens wherever possible.

Only modify their navigation and progress behavior so they become conditional screens rather than mandatory steps.

Also update the Home/Dashboard and History screens so they support daily entries where different categories may have been recorded on different days.

The goal is to make EcoTrace feel like a flexible daily carbon activity tracker rather than a fixed questionnaire that users must complete in full every time.
