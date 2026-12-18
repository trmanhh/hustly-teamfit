# Hustly TeamFit API Contract

This document defines the shared API contract for the hackathon MVP. The contract covers the three product steps:

1. **Student Profile**
2. **AI Teammate Matching**
3. **Team Charter**

## Common conventions

- All endpoints use `Content-Type: application/json`.
- All request and response bodies are JSON.
- Successful responses use HTTP `200`.
- All times are in the Vietnam timezone (`Asia/Ho_Chi_Minh`, UTC+7).
- Availability days use Monday through Sunday numbered `1` through `7`.
- Time values use 24-hour `HH:mm` format, for example `"19:30"`.
- IDs are case-sensitive strings.
- The student ID format is `stu-` followed by three digits, for example `"stu-001"`.
- The current student ID is `"stu-001"` in all examples.

## Shared field definitions

### `competitionId`

- Type: `string`
- Required
- A non-empty competition identifier, for example `"hackathon-2026"`.

### `role`

- Type: `string`
- Required
- Allowed values:
  - `"frontend"`
  - `"backend"`
  - `"ai-data"`
  - `"design"`
  - `"product"`

### `skills`

- Type: `string[]`
- Required
- A list of free-form skill names, for example `"react"` or `"machine-learning"`.
- An empty array is allowed.

### `availability`

- Type: `object[]`
- Required
- Each object contains:
  - `day`: integer from `1` to `7`
  - `start`: string in `HH:mm` format
  - `end`: string in `HH:mm` format
- `start` must be earlier than `end`.
- An empty array means that no availability was provided.

Day values:

| Value | Day |
| --- | --- |
| `1` | Monday |
| `2` | Tuesday |
| `3` | Wednesday |
| `4` | Thursday |
| `5` | Friday |
| `6` | Saturday |
| `7` | Sunday |

### `commitment`

- Type: `string`
- Required
- Allowed values:
  - `"low"`
  - `"medium"`
  - `"high"`

### `goal`

- Type: `string`
- Required
- Allowed values:
  - `"learn"`
  - `"build"`
  - `"win"`

### Student profile

```json
{
  "id": "stu-001",
  "name": "Nguyen An",
  "role": "frontend",
  "skills": ["react", "typescript", "ui-ux"],
  "availability": [
    {
      "day": 6,
      "start": "19:00",
      "end": "22:00"
    },
    {
      "day": 7,
      "start": "09:00",
      "end": "12:00"
    }
  ],
  "commitment": "high",
  "goal": "win"
}
```

The current student profile has the following field types:

| Field | Type | Required | Notes |
| --- | --- | --- | --- |
| `id` | `string` | Yes | Student ID in `stu-xxx` format |
| `name` | `string` | Yes | Non-empty |
| `role` | `string` | Yes | One of the allowed `role` values |
| `skills` | `string[]` | Yes | Free-form skill names |
| `availability` | `object[]` | Yes | Vietnam-time availability slots |
| `commitment` | `string` | Yes | One of the allowed `commitment` values |
| `goal` | `string` | Yes | One of the allowed `goal` values |

## Error response

All error responses use this same shape:

```json
{
  "error": {
    "code": "INVALID_REQUEST",
    "message": "Request body is invalid.",
    "details": [
      {
        "field": "studentProfile.availability",
        "message": "Availability slots must use days 1 through 7."
      }
    ]
  }
}
```

| Field | Type | Required | Notes |
| --- | --- | --- | --- |
| `error.code` | `string` | Yes | One of the allowed error codes below |
| `error.message` | `string` | Yes | Human-readable error summary |
| `error.details` | `object[]` | Yes | Validation details; use an empty array when none apply |
| `error.details[].field` | `string` | Yes | Request field path |
| `error.details[].message` | `string` | Yes | Human-readable field error |

Allowed error codes:

| Code | HTTP status | Meaning |
| --- | --- | --- |
| `"INVALID_REQUEST"` | `400` | Request JSON or required fields are invalid |
| `"COMPETITION_NOT_FOUND"` | `404` | The competition ID does not exist |
| `"INTERNAL_ERROR"` | `500` | An unexpected server error occurred |

---

## POST `/api/match`

Returns recommended students for the current student profile.

### Request

```json
{
  "competitionId": "hackathon-2026",
  "studentProfile": {
    "id": "stu-001",
    "name": "Nguyen An",
    "role": "frontend",
    "skills": ["react", "typescript", "ui-ux"],
    "availability": [
      {
        "day": 6,
        "start": "19:00",
        "end": "22:00"
      },
      {
        "day": 7,
        "start": "09:00",
        "end": "12:00"
      }
    ],
    "commitment": "high",
    "goal": "win"
  }
}
```

Request fields:

| Field | Type | Required |
| --- | --- | --- |
| `competitionId` | `string` | Yes |
| `studentProfile` | `object` | Yes |
| `studentProfile.id` | `string` | Yes |
| `studentProfile.name` | `string` | Yes |
| `studentProfile.role` | `string` | Yes |
| `studentProfile.skills` | `string[]` | Yes |
| `studentProfile.availability` | `object[]` | Yes |
| `studentProfile.commitment` | `string` | Yes |
| `studentProfile.goal` | `string` | Yes |

### Success response

```json
{
  "competitionId": "hackathon-2026",
  "recommendedStudents": [
    {
      "id": "stu-002",
      "name": "Tran Binh",
      "role": "backend",
      "skills": ["nodejs", "typescript", "sql"],
      "compatibilityScore": 92,
      "strengths": [
        "Complements the frontend profile with backend skills",
        "Has a high commitment level"
      ],
      "risks": [
        "Both students prefer a high-intensity schedule"
      ],
      "matchingExplanation": "Tran Binh is a strong match because the profiles share TypeScript, have overlapping Saturday evening availability, and cover complementary frontend and backend responsibilities."
    },
    {
      "id": "stu-003",
      "name": "Le Chi",
      "role": "ai-data",
      "skills": ["python", "machine-learning", "sql"],
      "compatibilityScore": 86,
      "strengths": [
        "Adds AI and data capabilities",
        "Can work on Saturday evening"
      ],
      "risks": [
        "No overlapping Sunday morning availability"
      ],
      "matchingExplanation": "Le Chi adds AI and data expertise and has Saturday evening availability that overlaps with the current student."
    }
  ]
}
```

Response fields:

| Field | Type | Required | Notes |
| --- | --- | --- | --- |
| `competitionId` | `string` | Yes | Echoes the requested competition ID |
| `recommendedStudents` | `object[]` | Yes | Ordered from highest to lower compatibility |
| `recommendedStudents[].id` | `string` | Yes | Student ID |
| `recommendedStudents[].name` | `string` | Yes | Student name |
| `recommendedStudents[].role` | `string` | Yes | One of the allowed `role` values |
| `recommendedStudents[].skills` | `string[]` | Yes | Student skills |
| `recommendedStudents[].compatibilityScore` | `integer` | Yes | Integer from `0` to `100` |
| `recommendedStudents[].strengths` | `string[]` | Yes | Matching strengths |
| `recommendedStudents[].risks` | `string[]` | Yes | Potential matching risks |
| `recommendedStudents[].matchingExplanation` | `string` | Yes | Short explanation for the recommendation |

### Error responses

Use the common error response shape. Example `400` response:

```json
{
  "error": {
    "code": "INVALID_REQUEST",
    "message": "Request body is invalid.",
    "details": [
      {
        "field": "studentProfile.role",
        "message": "Role must be one of the allowed role values."
      }
    ]
  }
}
```

---

## POST `/api/charter`

Creates a team charter from the current student profile and selected student IDs.

### Request

```json
{
  "competitionId": "hackathon-2026",
  "currentStudentProfile": {
    "id": "stu-001",
    "name": "Nguyen An",
    "role": "frontend",
    "skills": ["react", "typescript", "ui-ux"],
    "availability": [
      {
        "day": 6,
        "start": "19:00",
        "end": "22:00"
      },
      {
        "day": 7,
        "start": "09:00",
        "end": "12:00"
      }
    ],
    "commitment": "high",
    "goal": "win"
  },
  "selectedStudentIds": [
    "stu-002",
    "stu-003"
  ]
}
```

Request fields:

| Field | Type | Required | Notes |
| --- | --- | --- | --- |
| `competitionId` | `string` | Yes | Competition identifier |
| `currentStudentProfile` | `object` | Yes | Current student profile |
| `selectedStudentIds` | `string[]` | Yes | IDs of selected students; must not contain the current student ID |

The `currentStudentProfile` fields use the same types and allowed values as the shared student profile definition.

### Success response

```json
{
  "competitionId": "hackathon-2026",
  "teamObjective": "Build a complete, user-friendly AI hackathon prototype and demonstrate it clearly to judges.",
  "memberRoles": [
    {
      "studentId": "stu-001",
      "role": "frontend"
    },
    {
      "studentId": "stu-002",
      "role": "backend"
    },
    {
      "studentId": "stu-003",
      "role": "ai-data"
    }
  ],
  "responsibilities": [
    {
      "studentId": "stu-001",
      "tasks": [
        "Build the main user flow",
        "Create the presentation-ready interface"
      ]
    },
    {
      "studentId": "stu-002",
      "tasks": [
        "Build the API",
        "Set up data persistence"
      ]
    },
    {
      "studentId": "stu-003",
      "tasks": [
        "Build the AI matching logic",
        "Prepare demo data"
      ]
    }
  ],
  "suggestedMeetingTime": {
    "day": 6,
    "start": "19:00",
    "end": "21:00",
    "timezone": "Asia/Ho_Chi_Minh"
  },
  "first48HourChecklist": [
    "Confirm the problem statement and target users",
    "Agree on the MVP scope and demo flow",
    "Create a shared task board",
    "Build and connect the first end-to-end prototype",
    "Prepare a short demo and rehearse it"
  ],
  "risks": [
    "The team has a high commitment level but limited overlap outside Saturday evening",
    "AI matching logic may need a simplified MVP implementation"
  ],
  "recommendations": [
    "Use a single shared repository and keep integrations simple",
    "Make a final scope cut before the first 24 hours end"
  ]
}
```

Response fields:

| Field | Type | Required | Notes |
| --- | --- | --- | --- |
| `competitionId` | `string` | Yes | Echoes the requested competition ID |
| `teamObjective` | `string` | Yes | Shared team objective |
| `memberRoles` | `object[]` | Yes | Assigned role for each team member |
| `memberRoles[].studentId` | `string` | Yes | Team member ID |
| `memberRoles[].role` | `string` | Yes | One of the allowed `role` values |
| `responsibilities` | `object[]` | Yes | Responsibility list for each team member |
| `responsibilities[].studentId` | `string` | Yes | Team member ID |
| `responsibilities[].tasks` | `string[]` | Yes | Assigned tasks |
| `suggestedMeetingTime` | `object \| null` | Yes | `null` when no common availability exists |
| `suggestedMeetingTime.day` | `integer` | When non-null | Day number from `1` to `7` |
| `suggestedMeetingTime.start` | `string` | When non-null | Start time in `HH:mm` format |
| `suggestedMeetingTime.end` | `string` | When non-null | End time in `HH:mm` format |
| `suggestedMeetingTime.timezone` | `string` | When non-null | Always `"Asia/Ho_Chi_Minh"` |
| `first48HourChecklist` | `string[]` | Yes | Ordered first 48-hour actions |
| `risks` | `string[]` | Yes | Team risks |
| `recommendations` | `string[]` | Yes | Suggested team actions |

When there is no common availability, `suggestedMeetingTime` must be `null`. Example:

```json
{
  "competitionId": "hackathon-2026",
  "teamObjective": "Build a complete, user-friendly AI hackathon prototype and demonstrate it clearly to judges.",
  "memberRoles": [
    {
      "studentId": "stu-001",
      "role": "frontend"
    },
    {
      "studentId": "stu-002",
      "role": "backend"
    }
  ],
  "responsibilities": [
    {
      "studentId": "stu-001",
      "tasks": [
        "Build the main user flow"
      ]
    },
    {
      "studentId": "stu-002",
      "tasks": [
        "Build the API"
      ]
    }
  ],
  "suggestedMeetingTime": null,
  "first48HourChecklist": [
    "Confirm the problem statement and target users",
    "Agree on the MVP scope and demo flow"
  ],
  "risks": [
    "No common availability was found"
  ],
  "recommendations": [
    "Update availability or agree on a flexible async check-in"
  ]
}
```

### Error responses

Use the common error response shape. Example `404` response:

```json
{
  "error": {
    "code": "COMPETITION_NOT_FOUND",
    "message": "Competition was not found.",
    "details": []
  }
}
```
