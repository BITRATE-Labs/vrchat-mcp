# Tool Catalog (generated)

Spec: VRChat API (1.24.0)

This file is generated without starting the MCP server. It reflects curated tools plus the auto-generated tool catalog (curated read/write replacements are omitted).

## Curated tools
### vrchat_avatar_profile
Get an avatar profile by avatarId. (read-only)

Input schema:

```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "type": "object",
  "properties": {
    "fields": {
      "type": "array",
      "items": {
        "type": "string"
      }
    },
    "compact": {
      "type": "boolean"
    },
    "maxArrayLength": {
      "type": "integer",
      "exclusiveMinimum": 0,
      "maximum": 9007199254740991
    },
    "avatarId": {
      "type": "string"
    }
  },
  "required": [
    "avatarId"
  ],
  "additionalProperties": false
}
```

Output schema:

```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "type": "object",
  "properties": {
    "avatarId": {
      "type": "string"
    },
    "stale": {
      "type": "boolean"
    },
    "avatar": {
      "type": "object",
      "propertyNames": {
        "type": "string"
      },
      "additionalProperties": {}
    },
    "vrcxMemo": {
      "type": "object",
      "properties": {
        "editedAt": {
          "type": [
            "string",
            "null"
          ]
        },
        "memo": {
          "type": [
            "string",
            "null"
          ]
        }
      },
      "required": [
        "editedAt",
        "memo"
      ],
      "additionalProperties": false
    }
  },
  "required": [
    "avatarId",
    "stale",
    "avatar"
  ],
  "additionalProperties": false
}
```

### vrchat_avatar_update
Edit your own avatar metadata. Asset files stay untouched. Preview with dryRun. Confirm releaseStatus changes. Public can expose private or restricted work, and private breaks access for current wearers. Content tags merge. clearContentTags removes every content_* tag, including unknown ones. (write, destructive)

Input schema:

```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "type": "object",
  "properties": {
    "avatar": {
      "type": "string",
      "minLength": 1,
      "description": "Your avatar ID or exact name."
    },
    "name": {
      "description": "New name for the avatar.",
      "type": "string",
      "minLength": 1
    },
    "description": {
      "description": "New description. Pass \"\" to clear it.",
      "type": "string"
    },
    "releaseStatus": {
      "description": "Confirm before changing visibility.",
      "type": "string",
      "enum": [
        "public",
        "private",
        "hidden"
      ]
    },
    "addTags": {
      "description": "Add these content tags.",
      "minItems": 1,
      "type": "array",
      "items": {
        "type": "string",
        "enum": [
          "content_sex",
          "content_adult",
          "content_violence",
          "content_gore",
          "content_horror"
        ]
      }
    },
    "removeTags": {
      "description": "Remove these content tags.",
      "minItems": 1,
      "type": "array",
      "items": {
        "type": "string",
        "enum": [
          "content_sex",
          "content_adult",
          "content_violence",
          "content_gore",
          "content_horror"
        ]
      }
    },
    "clearContentTags": {
      "description": "Remove all content_* tags.",
      "type": "boolean"
    },
    "dryRun": {
      "description": "Preview without writing.",
      "type": "boolean"
    }
  },
  "required": [
    "avatar"
  ],
  "additionalProperties": false
}
```

Output schema:

```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "type": "object",
  "properties": {
    "avatarId": {
      "type": "string"
    },
    "name": {
      "type": "string"
    },
    "dryRun": {
      "type": "boolean"
    },
    "status": {
      "type": "string",
      "enum": [
        "updated",
        "unchanged"
      ]
    },
    "changes": {
      "type": "object",
      "propertyNames": {
        "type": "string"
      },
      "additionalProperties": {}
    },
    "tags": {
      "type": "array",
      "items": {
        "type": "string"
      }
    }
  },
  "required": [
    "avatarId",
    "dryRun",
    "status",
    "tags"
  ],
  "additionalProperties": false
}
```

### vrchat_boop
Boop users by ID or exact display name. (write)

Input schema:

```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "type": "object",
  "properties": {
    "user": {
      "type": "string",
      "minLength": 1
    },
    "users": {
      "minItems": 1,
      "maxItems": 50,
      "type": "array",
      "items": {
        "type": "string",
        "minLength": 1
      }
    },
    "dryRun": {
      "type": "boolean"
    },
    "continueOnError": {
      "type": "boolean"
    },
    "retry": {
      "type": "object",
      "properties": {
        "maxAttempts": {
          "type": "integer",
          "minimum": 1,
          "maximum": 8
        },
        "baseDelayMs": {
          "type": "integer",
          "minimum": 0,
          "maximum": 60000
        },
        "maxDelayMs": {
          "type": "integer",
          "minimum": 0,
          "maximum": 120000
        }
      },
      "additionalProperties": false
    },
    "emojiId": {
      "type": "string"
    },
    "emojiVersion": {
      "type": "integer",
      "minimum": -9007199254740991,
      "maximum": 9007199254740991
    },
    "inventoryItemId": {
      "type": "string"
    }
  },
  "additionalProperties": false
}
```

Output schema:

```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "type": "object",
  "properties": {
    "status": {
      "type": "string",
      "enum": [
        "completed",
        "dry_run"
      ]
    },
    "dryRun": {
      "type": "boolean"
    },
    "continueOnError": {
      "type": "boolean"
    },
    "totalTargets": {
      "type": "integer",
      "minimum": 0,
      "maximum": 9007199254740991
    },
    "sent": {
      "type": "integer",
      "minimum": 0,
      "maximum": 9007199254740991
    },
    "failed": {
      "type": "integer",
      "minimum": 0,
      "maximum": 9007199254740991
    },
    "skipped": {
      "type": "integer",
      "minimum": 0,
      "maximum": 9007199254740991
    },
    "stoppedAfterFailure": {
      "type": "boolean"
    },
    "results": {
      "type": "array",
      "items": {
        "type": "object",
        "properties": {
          "target": {
            "type": "string"
          },
          "userId": {
            "type": "string"
          },
          "displayName": {
            "type": "string"
          },
          "status": {
            "type": "string",
            "enum": [
              "sent",
              "failed",
              "skipped",
              "would_send"
            ]
          },
          "attempts": {
            "type": "integer",
            "minimum": 0,
            "maximum": 9007199254740991
          },
          "notification": {
            "type": "object",
            "propertyNames": {
              "type": "string"
            },
            "additionalProperties": {}
          },
          "data": {},
          "error": {
            "type": "string"
          }
        },
        "required": [
          "target",
          "status"
        ],
        "additionalProperties": false
      }
    }
  },
  "required": [
    "status",
    "dryRun",
    "continueOnError",
    "totalTargets",
    "sent",
    "failed",
    "skipped",
    "results"
  ],
  "additionalProperties": false
}
```

### vrchat_event_create
Create a group calendar event. (write)

Input schema:

```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "type": "object",
  "properties": {
    "accessType": {
      "default": "group",
      "type": "string",
      "enum": [
        "group",
        "public"
      ]
    },
    "category": {
      "default": "other",
      "type": "string",
      "enum": [
        "arts",
        "avatars",
        "dance",
        "education",
        "exploration",
        "film_media",
        "gaming",
        "hangout",
        "music",
        "other",
        "performance",
        "roleplaying",
        "wellness"
      ]
    },
    "closeInstanceAfterEndMinutes": {
      "type": "integer",
      "minimum": -9007199254740991,
      "maximum": 9007199254740991
    },
    "description": {
      "type": "string",
      "minLength": 1
    },
    "endsAt": {
      "type": "string",
      "format": "date-time",
      "pattern": "^(?:(?:\\d\\d[2468][048]|\\d\\d[13579][26]|\\d\\d0[48]|[02468][048]00|[13579][26]00)-02-29|\\d{4}-(?:(?:0[13578]|1[02])-(?:0[1-9]|[12]\\d|3[01])|(?:0[469]|11)-(?:0[1-9]|[12]\\d|30)|(?:02)-(?:0[1-9]|1\\d|2[0-8])))T(?:(?:[01]\\d|2[0-3]):[0-5]\\d:[0-5]\\d(?:\\.\\d+)?(?:Z|([+-](?:[01]\\d|2[0-3]):[0-5]\\d)))$"
    },
    "featured": {
      "default": false,
      "type": "boolean"
    },
    "guestEarlyJoinMinutes": {
      "type": "integer",
      "minimum": -9007199254740991,
      "maximum": 9007199254740991
    },
    "hostEarlyJoinMinutes": {
      "type": "integer",
      "minimum": -9007199254740991,
      "maximum": 9007199254740991
    },
    "imageId": {
      "type": "string"
    },
    "isDraft": {
      "default": true,
      "type": "boolean"
    },
    "languages": {
      "maxItems": 3,
      "type": "array",
      "items": {
        "type": "string"
      }
    },
    "occurrenceKind": {
      "description": "Recurring schedules require explicit series.",
      "type": "string",
      "enum": [
        "single",
        "series"
      ]
    },
    "parentId": {
      "type": "string"
    },
    "platforms": {
      "type": "array",
      "items": {
        "type": "string",
        "enum": [
          "android",
          "ios",
          "standalonewindows"
        ]
      }
    },
    "recurrence": {
      "type": "object",
      "properties": {
        "daysOfWeek": {
          "type": "array",
          "items": {
            "type": "string",
            "enum": [
              "FR",
              "MO",
              "SA",
              "SU",
              "TH",
              "TU",
              "WE"
            ]
          }
        },
        "end": {
          "type": "object",
          "properties": {
            "count": {
              "type": "integer",
              "minimum": 1,
              "maximum": 9007199254740991
            },
            "date": {
              "type": "string"
            },
            "type": {
              "default": "afterDate",
              "type": "string",
              "enum": [
                "afterDate",
                "afterOccurrences"
              ]
            }
          },
          "required": [
            "type"
          ],
          "additionalProperties": {}
        },
        "frequency": {
          "default": "weekly",
          "type": "string",
          "enum": [
            "daily",
            "monthly",
            "weekly",
            "yearly"
          ]
        },
        "interval": {
          "type": "integer",
          "minimum": 1,
          "maximum": 9007199254740991
        },
        "timezone": {
          "type": "string"
        }
      },
      "required": [
        "frequency",
        "interval",
        "timezone"
      ],
      "additionalProperties": {}
    },
    "roleIds": {
      "type": "array",
      "items": {
        "type": "string"
      }
    },
    "sendCreationNotification": {
      "default": false,
      "type": "boolean"
    },
    "startsAt": {
      "type": "string",
      "format": "date-time",
      "pattern": "^(?:(?:\\d\\d[2468][048]|\\d\\d[13579][26]|\\d\\d0[48]|[02468][048]00|[13579][26]00)-02-29|\\d{4}-(?:(?:0[13578]|1[02])-(?:0[1-9]|[12]\\d|3[01])|(?:0[469]|11)-(?:0[1-9]|[12]\\d|30)|(?:02)-(?:0[1-9]|1\\d|2[0-8])))T(?:(?:[01]\\d|2[0-3]):[0-5]\\d:[0-5]\\d(?:\\.\\d+)?(?:Z|([+-](?:[01]\\d|2[0-3]):[0-5]\\d)))$"
    },
    "tags": {
      "maxItems": 5,
      "type": "array",
      "items": {
        "type": "string",
        "minLength": 1,
        "maxLength": 100
      }
    },
    "title": {
      "type": "string",
      "minLength": 1,
      "maxLength": 64
    },
    "usesInstanceOverflow": {
      "type": "boolean"
    },
    "groupId": {
      "type": "string"
    }
  },
  "required": [
    "accessType",
    "category",
    "description",
    "endsAt",
    "featured",
    "isDraft",
    "sendCreationNotification",
    "startsAt",
    "title",
    "groupId"
  ],
  "additionalProperties": {}
}
```

Output schema:

```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "type": "object",
  "properties": {
    "status": {
      "type": "string",
      "enum": [
        "created",
        "updated",
        "deleted",
        "followed",
        "unfollowed"
      ]
    },
    "event": {
      "anyOf": [
        {
          "type": "object",
          "propertyNames": {
            "type": "string"
          },
          "additionalProperties": {}
        },
        {
          "type": "null"
        }
      ]
    },
    "result": {
      "anyOf": [
        {
          "type": "object",
          "properties": {
            "success": {
              "type": "object",
              "properties": {
                "message": {
                  "type": "string",
                  "minLength": 1
                },
                "status_code": {
                  "type": "integer",
                  "minimum": 100,
                  "maximum": 9007199254740991
                },
                "waf_code": {
                  "type": "integer",
                  "minimum": -9007199254740991,
                  "maximum": 9007199254740991
                }
              },
              "required": [
                "status_code"
              ],
              "additionalProperties": {}
            }
          },
          "additionalProperties": {}
        },
        {
          "type": "null"
        }
      ]
    }
  },
  "required": [
    "status"
  ],
  "additionalProperties": false
}
```

### vrchat_event_delete
Check target kind and delete a group event. (write, destructive)

Input schema:

```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "type": "object",
  "properties": {
    "groupId": {
      "type": "string"
    },
    "calendarId": {
      "type": "string"
    },
    "targetKind": {
      "type": "string",
      "enum": [
        "single_event",
        "occurrence",
        "series"
      ],
      "description": "Confirm a single event, one occurrence or the entire series."
    }
  },
  "required": [
    "groupId",
    "calendarId",
    "targetKind"
  ],
  "additionalProperties": false
}
```

Output schema:

```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "type": "object",
  "properties": {
    "status": {
      "type": "string",
      "enum": [
        "created",
        "updated",
        "deleted",
        "followed",
        "unfollowed"
      ]
    },
    "event": {
      "anyOf": [
        {
          "type": "object",
          "propertyNames": {
            "type": "string"
          },
          "additionalProperties": {}
        },
        {
          "type": "null"
        }
      ]
    },
    "result": {
      "anyOf": [
        {
          "type": "object",
          "properties": {
            "success": {
              "type": "object",
              "properties": {
                "message": {
                  "type": "string",
                  "minLength": 1
                },
                "status_code": {
                  "type": "integer",
                  "minimum": 100,
                  "maximum": 9007199254740991
                },
                "waf_code": {
                  "type": "integer",
                  "minimum": -9007199254740991,
                  "maximum": 9007199254740991
                }
              },
              "required": [
                "status_code"
              ],
              "additionalProperties": {}
            }
          },
          "additionalProperties": {}
        },
        {
          "type": "null"
        }
      ]
    }
  },
  "required": [
    "status"
  ],
  "additionalProperties": false
}
```

### vrchat_event_follow
Follow or unfollow a group calendar event. (write)

Input schema:

```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "type": "object",
  "properties": {
    "groupId": {
      "type": "string"
    },
    "calendarId": {
      "type": "string"
    },
    "isFollowing": {
      "type": "boolean"
    }
  },
  "required": [
    "groupId",
    "calendarId",
    "isFollowing"
  ],
  "additionalProperties": false
}
```

Output schema:

```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "type": "object",
  "properties": {
    "status": {
      "type": "string",
      "enum": [
        "created",
        "updated",
        "deleted",
        "followed",
        "unfollowed"
      ]
    },
    "event": {
      "anyOf": [
        {
          "type": "object",
          "propertyNames": {
            "type": "string"
          },
          "additionalProperties": {}
        },
        {
          "type": "null"
        }
      ]
    },
    "result": {
      "anyOf": [
        {
          "type": "object",
          "properties": {
            "success": {
              "type": "object",
              "properties": {
                "message": {
                  "type": "string",
                  "minLength": 1
                },
                "status_code": {
                  "type": "integer",
                  "minimum": 100,
                  "maximum": 9007199254740991
                },
                "waf_code": {
                  "type": "integer",
                  "minimum": -9007199254740991,
                  "maximum": 9007199254740991
                }
              },
              "required": [
                "status_code"
              ],
              "additionalProperties": {}
            }
          },
          "additionalProperties": {}
        },
        {
          "type": "null"
        }
      ]
    }
  },
  "required": [
    "status"
  ],
  "additionalProperties": false
}
```

### vrchat_event_update
Edit the specified event. Recurring targets require targetKind. (write)

Input schema:

```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "type": "object",
  "properties": {
    "category": {
      "type": "string"
    },
    "closeInstanceAfterEndMinutes": {
      "type": "integer",
      "minimum": -9007199254740991,
      "maximum": 9007199254740991
    },
    "description": {
      "type": "string",
      "minLength": 1
    },
    "endsAt": {
      "type": "string",
      "format": "date-time",
      "pattern": "^(?:(?:\\d\\d[2468][048]|\\d\\d[13579][26]|\\d\\d0[48]|[02468][048]00|[13579][26]00)-02-29|\\d{4}-(?:(?:0[13578]|1[02])-(?:0[1-9]|[12]\\d|3[01])|(?:0[469]|11)-(?:0[1-9]|[12]\\d|30)|(?:02)-(?:0[1-9]|1\\d|2[0-8])))T(?:(?:[01]\\d|2[0-3]):[0-5]\\d:[0-5]\\d(?:\\.\\d+)?(?:Z|([+-](?:[01]\\d|2[0-3]):[0-5]\\d)))$"
    },
    "featured": {
      "type": "boolean"
    },
    "guestEarlyJoinMinutes": {
      "type": "integer",
      "minimum": -9007199254740991,
      "maximum": 9007199254740991
    },
    "hostEarlyJoinMinutes": {
      "type": "integer",
      "minimum": -9007199254740991,
      "maximum": 9007199254740991
    },
    "imageId": {
      "type": "string"
    },
    "isDraft": {
      "type": "boolean"
    },
    "languages": {
      "type": "array",
      "items": {
        "type": "string"
      }
    },
    "parentId": {
      "type": "string"
    },
    "platforms": {
      "type": "array",
      "items": {
        "type": "string"
      }
    },
    "recurrence": {
      "type": "object",
      "properties": {
        "daysOfWeek": {
          "type": "array",
          "items": {
            "type": "string",
            "enum": [
              "FR",
              "MO",
              "SA",
              "SU",
              "TH",
              "TU",
              "WE"
            ]
          }
        },
        "end": {
          "type": "object",
          "properties": {
            "count": {
              "type": "integer",
              "minimum": 1,
              "maximum": 9007199254740991
            },
            "date": {
              "type": "string"
            },
            "type": {
              "default": "afterDate",
              "type": "string",
              "enum": [
                "afterDate",
                "afterOccurrences"
              ]
            }
          },
          "required": [
            "type"
          ],
          "additionalProperties": {}
        },
        "frequency": {
          "default": "weekly",
          "type": "string",
          "enum": [
            "daily",
            "monthly",
            "weekly",
            "yearly"
          ]
        },
        "interval": {
          "type": "integer",
          "minimum": 1,
          "maximum": 9007199254740991
        },
        "timezone": {
          "type": "string"
        }
      },
      "required": [
        "frequency",
        "interval",
        "timezone"
      ],
      "additionalProperties": {}
    },
    "roleIds": {
      "type": "array",
      "items": {
        "type": "string"
      }
    },
    "sendCreationNotification": {
      "default": false,
      "type": "boolean"
    },
    "startsAt": {
      "type": "string",
      "format": "date-time",
      "pattern": "^(?:(?:\\d\\d[2468][048]|\\d\\d[13579][26]|\\d\\d0[48]|[02468][048]00|[13579][26]00)-02-29|\\d{4}-(?:(?:0[13578]|1[02])-(?:0[1-9]|[12]\\d|3[01])|(?:0[469]|11)-(?:0[1-9]|[12]\\d|30)|(?:02)-(?:0[1-9]|1\\d|2[0-8])))T(?:(?:[01]\\d|2[0-3]):[0-5]\\d:[0-5]\\d(?:\\.\\d+)?(?:Z|([+-](?:[01]\\d|2[0-3]):[0-5]\\d)))$"
    },
    "tags": {
      "type": "array",
      "items": {
        "type": "string"
      }
    },
    "title": {
      "type": "string",
      "minLength": 1
    },
    "usesInstanceOverflow": {
      "type": "boolean"
    },
    "groupId": {
      "type": "string"
    },
    "calendarId": {
      "type": "string"
    },
    "targetKind": {
      "description": "Required for a recurring occurrence or parent series.",
      "type": "string",
      "enum": [
        "single_event",
        "occurrence",
        "series"
      ]
    },
    "occurrenceKind": {
      "not": {}
    }
  },
  "required": [
    "groupId",
    "calendarId"
  ],
  "additionalProperties": {}
}
```

Output schema:

```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "type": "object",
  "properties": {
    "status": {
      "type": "string",
      "enum": [
        "created",
        "updated",
        "deleted",
        "followed",
        "unfollowed"
      ]
    },
    "event": {
      "anyOf": [
        {
          "type": "object",
          "propertyNames": {
            "type": "string"
          },
          "additionalProperties": {}
        },
        {
          "type": "null"
        }
      ]
    },
    "result": {
      "anyOf": [
        {
          "type": "object",
          "properties": {
            "success": {
              "type": "object",
              "properties": {
                "message": {
                  "type": "string",
                  "minLength": 1
                },
                "status_code": {
                  "type": "integer",
                  "minimum": 100,
                  "maximum": 9007199254740991
                },
                "waf_code": {
                  "type": "integer",
                  "minimum": -9007199254740991,
                  "maximum": 9007199254740991
                }
              },
              "required": [
                "status_code"
              ],
              "additionalProperties": {}
            }
          },
          "additionalProperties": {}
        },
        {
          "type": "null"
        }
      ]
    }
  },
  "required": [
    "status"
  ],
  "additionalProperties": false
}
```

### vrchat_events_discover
Find public events by category or tag. (read-only)

Input schema:

```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "type": "object",
  "properties": {
    "fields": {
      "type": "array",
      "items": {
        "type": "string"
      }
    },
    "compact": {
      "type": "boolean"
    },
    "maxArrayLength": {
      "type": "integer",
      "exclusiveMinimum": 0,
      "maximum": 9007199254740991
    },
    "scope": {
      "type": "string",
      "enum": [
        "all",
        "live",
        "upcoming"
      ]
    },
    "categories": {
      "type": "array",
      "items": {
        "type": "string",
        "enum": [
          "arts",
          "avatars",
          "dance",
          "education",
          "exploration",
          "film_media",
          "gaming",
          "hangout",
          "music",
          "other",
          "performance",
          "roleplaying",
          "wellness"
        ]
      }
    },
    "tags": {
      "type": "array",
      "items": {
        "type": "string"
      }
    },
    "featuredResults": {
      "type": "string",
      "enum": [
        "exclude",
        "include",
        "skip"
      ]
    },
    "nonFeaturedResults": {
      "type": "string",
      "enum": [
        "exclude",
        "include",
        "skip"
      ]
    },
    "personalizedResults": {
      "type": "string",
      "enum": [
        "exclude",
        "include",
        "skip"
      ]
    },
    "minimumInterestCount": {
      "type": "integer",
      "minimum": 0,
      "maximum": 9007199254740991
    },
    "minimumRemainingMinutes": {
      "type": "integer",
      "minimum": 0,
      "maximum": 9007199254740991
    },
    "upcomingOffsetMinutes": {
      "type": "integer",
      "minimum": 0,
      "maximum": 9007199254740991
    },
    "nextCursor": {
      "type": "string"
    },
    "pageSize": {
      "type": "integer",
      "minimum": 1,
      "maximum": 100
    },
    "maxPages": {
      "type": "integer",
      "minimum": 1,
      "maximum": 20
    },
    "maxItems": {
      "type": "integer",
      "minimum": 1,
      "maximum": 9007199254740991
    }
  },
  "additionalProperties": false
}
```

Output schema:

```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "type": "object",
  "properties": {
    "scope": {
      "type": "string",
      "enum": [
        "all",
        "live",
        "upcoming"
      ]
    },
    "pageSize": {
      "type": "integer",
      "minimum": 1,
      "maximum": 9007199254740991
    },
    "maxPages": {
      "type": "integer",
      "minimum": 1,
      "maximum": 9007199254740991
    },
    "maxItems": {
      "type": "integer",
      "minimum": 1,
      "maximum": 9007199254740991
    },
    "totalEvents": {
      "type": "integer",
      "minimum": 0,
      "maximum": 9007199254740991
    },
    "truncated": {
      "type": "boolean"
    },
    "nextCursor": {
      "type": "string"
    },
    "page": {
      "type": "object",
      "properties": {
        "pages": {
          "type": "integer",
          "minimum": 0,
          "maximum": 9007199254740991
        },
        "items": {
          "type": "integer",
          "minimum": 0,
          "maximum": 9007199254740991
        },
        "pageSize": {
          "type": "integer",
          "minimum": 1,
          "maximum": 9007199254740991
        },
        "nextCursor": {
          "type": "string"
        },
        "truncated": {
          "type": "boolean"
        }
      },
      "required": [
        "pages",
        "items",
        "pageSize",
        "truncated"
      ],
      "additionalProperties": false
    },
    "events": {
      "type": "array",
      "items": {
        "type": "object",
        "propertyNames": {
          "type": "string"
        },
        "additionalProperties": {}
      }
    }
  },
  "required": [
    "pageSize",
    "maxPages",
    "maxItems",
    "totalEvents",
    "truncated",
    "page",
    "events"
  ],
  "additionalProperties": false
}
```

### vrchat_events_search
Search calendar events by term. (read-only)

Input schema:

```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "type": "object",
  "properties": {
    "fields": {
      "type": "array",
      "items": {
        "type": "string"
      }
    },
    "compact": {
      "type": "boolean"
    },
    "maxArrayLength": {
      "type": "integer",
      "exclusiveMinimum": 0,
      "maximum": 9007199254740991
    },
    "searchTerm": {
      "type": "string"
    },
    "utcOffset": {
      "type": "integer",
      "minimum": -9007199254740991,
      "maximum": 9007199254740991
    },
    "pageSize": {
      "type": "integer",
      "minimum": 1,
      "maximum": 100
    },
    "maxPages": {
      "type": "integer",
      "minimum": 1,
      "maximum": 20
    },
    "maxItems": {
      "type": "integer",
      "minimum": 1,
      "maximum": 9007199254740991
    }
  },
  "required": [
    "searchTerm"
  ],
  "additionalProperties": false
}
```

Output schema:

```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "type": "object",
  "properties": {
    "searchTerm": {
      "type": "string"
    },
    "utcOffset": {
      "type": "integer",
      "minimum": -9007199254740991,
      "maximum": 9007199254740991
    },
    "pageSize": {
      "type": "integer",
      "minimum": 1,
      "maximum": 9007199254740991
    },
    "maxPages": {
      "type": "integer",
      "minimum": 1,
      "maximum": 9007199254740991
    },
    "totalEvents": {
      "type": "integer",
      "minimum": 0,
      "maximum": 9007199254740991
    },
    "truncated": {
      "type": "boolean"
    },
    "page": {
      "type": "object",
      "properties": {
        "pages": {
          "type": "integer",
          "minimum": 0,
          "maximum": 9007199254740991
        },
        "items": {
          "type": "integer",
          "minimum": 0,
          "maximum": 9007199254740991
        },
        "pageSize": {
          "type": "integer",
          "minimum": 1,
          "maximum": 9007199254740991
        },
        "offsetStart": {
          "type": "integer",
          "minimum": 0,
          "maximum": 9007199254740991
        },
        "truncated": {
          "type": "boolean"
        }
      },
      "required": [
        "pages",
        "items",
        "pageSize",
        "offsetStart",
        "truncated"
      ],
      "additionalProperties": false
    },
    "events": {
      "type": "array",
      "items": {
        "type": "object",
        "propertyNames": {
          "type": "string"
        },
        "additionalProperties": {}
      }
    }
  },
  "required": [
    "searchTerm",
    "pageSize",
    "maxPages",
    "totalEvents",
    "truncated",
    "events"
  ],
  "additionalProperties": false
}
```

### vrchat_events_upcoming
List upcoming events (default 7 days). (read-only)

Input schema:

```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "type": "object",
  "properties": {
    "fields": {
      "type": "array",
      "items": {
        "type": "string"
      }
    },
    "compact": {
      "type": "boolean"
    },
    "maxArrayLength": {
      "type": "integer",
      "exclusiveMinimum": 0,
      "maximum": 9007199254740991
    },
    "from": {
      "type": "string"
    },
    "windowHours": {
      "type": "integer",
      "minimum": 1,
      "maximum": 168
    },
    "pageSize": {
      "type": "integer",
      "minimum": 1,
      "maximum": 100
    },
    "maxPages": {
      "type": "integer",
      "minimum": 1,
      "maximum": 20
    },
    "maxItems": {
      "type": "integer",
      "minimum": 1,
      "maximum": 9007199254740991
    }
  },
  "additionalProperties": false
}
```

Output schema:

```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "type": "object",
  "properties": {
    "from": {
      "type": "string"
    },
    "to": {
      "type": "string"
    },
    "windowHours": {
      "type": "integer",
      "minimum": 1,
      "maximum": 9007199254740991
    },
    "pageSize": {
      "type": "integer",
      "minimum": 1,
      "maximum": 9007199254740991
    },
    "maxPages": {
      "type": "integer",
      "minimum": 1,
      "maximum": 9007199254740991
    },
    "maxItems": {
      "type": "integer",
      "minimum": 1,
      "maximum": 9007199254740991
    },
    "totalEvents": {
      "type": "integer",
      "minimum": 0,
      "maximum": 9007199254740991
    },
    "truncated": {
      "type": "boolean"
    },
    "segments": {
      "type": "array",
      "items": {
        "type": "object",
        "properties": {
          "date": {
            "type": "string"
          },
          "page": {
            "type": "object",
            "properties": {
              "pages": {
                "type": "integer",
                "minimum": 0,
                "maximum": 9007199254740991
              },
              "items": {
                "type": "integer",
                "minimum": 0,
                "maximum": 9007199254740991
              },
              "pageSize": {
                "type": "integer",
                "minimum": 1,
                "maximum": 9007199254740991
              },
              "offsetStart": {
                "type": "integer",
                "minimum": 0,
                "maximum": 9007199254740991
              },
              "truncated": {
                "type": "boolean"
              }
            },
            "required": [
              "pages",
              "items",
              "pageSize",
              "offsetStart",
              "truncated"
            ],
            "additionalProperties": false
          }
        },
        "required": [
          "date"
        ],
        "additionalProperties": false
      }
    },
    "events": {
      "type": "array",
      "items": {
        "type": "object",
        "propertyNames": {
          "type": "string"
        },
        "additionalProperties": {}
      }
    }
  },
  "required": [
    "from",
    "to",
    "windowHours",
    "pageSize",
    "maxPages",
    "maxItems",
    "totalEvents",
    "truncated",
    "segments",
    "events"
  ],
  "additionalProperties": false
}
```

### vrchat_favorite_add
Add a user, avatar, or world to a favorite group. (write)

Input schema:

```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "type": "object",
  "properties": {
    "type": {
      "type": "string",
      "enum": [
        "avatar",
        "friend",
        "vrcPlusWorld",
        "world"
      ]
    },
    "targetId": {
      "type": "string",
      "minLength": 1,
      "description": "User/avatar/world ID to favorite."
    },
    "tags": {
      "minItems": 1,
      "type": "array",
      "items": {
        "type": "string"
      },
      "description": "Collection names from view=groups. Match the type."
    }
  },
  "required": [
    "type",
    "targetId",
    "tags"
  ],
  "additionalProperties": false
}
```

Output schema:

```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "type": "object",
  "properties": {
    "status": {
      "type": "string"
    },
    "favorite": {
      "anyOf": [
        {
          "type": "object",
          "properties": {
            "favoriteRecordId": {
              "type": "string"
            },
            "type": {
              "type": "string"
            },
            "targetId": {
              "type": "string"
            },
            "tags": {
              "type": "array",
              "items": {
                "type": "string"
              }
            }
          },
          "required": [
            "favoriteRecordId",
            "type",
            "targetId"
          ],
          "additionalProperties": false
        },
        {
          "type": "null"
        }
      ]
    },
    "result": {}
  },
  "required": [
    "status"
  ],
  "additionalProperties": false
}
```

### vrchat_favorite_remove
Remove a favorite by favoriteRecordId from vrchat_favorites. (write, destructive)

Input schema:

```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "type": "object",
  "properties": {
    "favoriteRecordId": {
      "type": "string",
      "description": "Use the favorite record ID."
    }
  },
  "required": [
    "favoriteRecordId"
  ],
  "additionalProperties": false
}
```

Output schema:

```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "type": "object",
  "properties": {
    "status": {
      "type": "string"
    },
    "favorite": {
      "anyOf": [
        {
          "type": "object",
          "properties": {
            "favoriteRecordId": {
              "type": "string"
            },
            "type": {
              "type": "string"
            },
            "targetId": {
              "type": "string"
            },
            "tags": {
              "type": "array",
              "items": {
                "type": "string"
              }
            }
          },
          "required": [
            "favoriteRecordId",
            "type",
            "targetId"
          ],
          "additionalProperties": false
        },
        {
          "type": "null"
        }
      ]
    },
    "result": {}
  },
  "required": [
    "status"
  ],
  "additionalProperties": false
}
```

### vrchat_favorites
List favorites, groups, limits or saved avatars. (read-only)

Input schema:

```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "type": "object",
  "properties": {
    "view": {
      "default": "favorites",
      "type": "string",
      "enum": [
        "favorites",
        "groups",
        "group",
        "limits",
        "avatars"
      ]
    },
    "type": {
      "description": "Type or collection filter.",
      "type": "string",
      "enum": [
        "avatar",
        "friend",
        "vrcPlusWorld",
        "world"
      ]
    },
    "tag": {
      "type": "string"
    },
    "favoriteGroupType": {
      "type": "string",
      "enum": [
        "avatar",
        "friend",
        "vrcPlusWorld",
        "world"
      ]
    },
    "favoriteGroupName": {
      "type": "string"
    },
    "userId": {
      "type": "string"
    },
    "ownerId": {
      "type": "string"
    },
    "query": {
      "type": "string"
    },
    "featured": {
      "type": "boolean"
    },
    "sort": {
      "type": "string"
    },
    "order": {
      "type": "string"
    },
    "notag": {
      "type": "string"
    },
    "releaseStatus": {
      "type": "string"
    },
    "maxUnityVersion": {
      "type": "string"
    },
    "minUnityVersion": {
      "type": "string"
    },
    "platform": {
      "type": "string"
    },
    "pageSize": {
      "type": "integer",
      "minimum": 1,
      "maximum": 100
    },
    "maxPages": {
      "type": "integer",
      "minimum": 1,
      "maximum": 50
    },
    "maxItems": {
      "type": "integer",
      "minimum": 1,
      "maximum": 9007199254740991
    },
    "offset": {
      "type": "integer",
      "minimum": 0,
      "maximum": 9007199254740991
    }
  },
  "required": [
    "view"
  ],
  "additionalProperties": false
}
```

Output schema:

```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "type": "object",
  "properties": {
    "view": {
      "type": "string"
    },
    "total": {
      "type": "integer",
      "minimum": 0,
      "maximum": 9007199254740991
    },
    "page": {
      "type": "object",
      "properties": {
        "pages": {
          "type": "integer",
          "minimum": 0,
          "maximum": 9007199254740991
        },
        "items": {
          "type": "integer",
          "minimum": 0,
          "maximum": 9007199254740991
        },
        "pageSize": {
          "type": "integer",
          "minimum": 1,
          "maximum": 9007199254740991
        },
        "offsetStart": {
          "type": "integer",
          "minimum": 0,
          "maximum": 9007199254740991
        },
        "truncated": {
          "type": "boolean"
        }
      },
      "required": [
        "pages",
        "items",
        "pageSize",
        "offsetStart",
        "truncated"
      ],
      "additionalProperties": false
    },
    "favorites": {
      "type": "array",
      "items": {
        "type": "object",
        "properties": {
          "favoriteRecordId": {
            "type": "string"
          },
          "type": {
            "type": "string"
          },
          "targetId": {
            "type": "string"
          },
          "tags": {
            "type": "array",
            "items": {
              "type": "string"
            }
          }
        },
        "required": [
          "favoriteRecordId",
          "type",
          "targetId"
        ],
        "additionalProperties": false
      }
    },
    "groups": {
      "type": "array",
      "items": {
        "type": "object",
        "properties": {
          "favoriteGroupId": {
            "type": "string"
          },
          "name": {
            "type": "string"
          },
          "displayName": {
            "type": "string"
          },
          "type": {
            "type": "string"
          },
          "visibility": {
            "type": "string"
          },
          "ownerId": {
            "type": "string"
          }
        },
        "required": [
          "favoriteGroupId",
          "name"
        ],
        "additionalProperties": false
      }
    },
    "group": {
      "anyOf": [
        {
          "type": "object",
          "properties": {
            "favoriteGroupId": {
              "type": "string"
            },
            "name": {
              "type": "string"
            },
            "displayName": {
              "type": "string"
            },
            "type": {
              "type": "string"
            },
            "visibility": {
              "type": "string"
            },
            "ownerId": {
              "type": "string"
            }
          },
          "required": [
            "favoriteGroupId",
            "name"
          ],
          "additionalProperties": false
        },
        {
          "type": "null"
        }
      ]
    },
    "limits": {
      "anyOf": [
        {
          "type": "object",
          "propertyNames": {
            "type": "string"
          },
          "additionalProperties": {}
        },
        {
          "type": "null"
        }
      ]
    },
    "avatars": {
      "type": "array",
      "items": {
        "type": "object",
        "properties": {
          "avatarId": {
            "type": "string"
          },
          "name": {
            "type": "string"
          },
          "authorId": {
            "type": "string"
          },
          "authorName": {
            "type": "string"
          },
          "releaseStatus": {
            "type": "string"
          },
          "updatedAt": {
            "type": "string"
          }
        },
        "required": [
          "avatarId",
          "name"
        ],
        "additionalProperties": false
      }
    },
    "notes": {
      "type": "array",
      "items": {
        "type": "string"
      }
    }
  },
  "required": [
    "view"
  ],
  "additionalProperties": false
}
```

### vrchat_friend_details
Get a friend's profile, status, and location details by display name or userId. (read-only)

Input schema:

```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "type": "object",
  "properties": {
    "name": {
      "type": "string"
    },
    "userId": {
      "type": "string"
    },
    "includeOffline": {
      "type": "boolean"
    }
  },
  "additionalProperties": false
}
```

Output schema:

```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "type": "object",
  "properties": {
    "friend": {
      "type": "object",
      "propertyNames": {
        "type": "string"
      },
      "additionalProperties": {}
    },
    "profile": {
      "type": "object",
      "propertyNames": {
        "type": "string"
      },
      "additionalProperties": {}
    },
    "location": {
      "type": "object",
      "properties": {
        "raw": {
          "type": [
            "string",
            "null"
          ]
        },
        "type": {
          "type": "string"
        },
        "worldId": {
          "type": "string"
        },
        "instanceId": {
          "type": "string"
        },
        "groupId": {
          "type": "string"
        },
        "accessType": {
          "type": "string"
        },
        "region": {
          "type": "string"
        },
        "worldName": {
          "type": "string"
        },
        "groupName": {
          "type": "string"
        },
        "groupShortCode": {
          "type": "string"
        }
      },
      "required": [
        "raw",
        "type"
      ],
      "additionalProperties": false
    },
    "instance": {
      "anyOf": [
        {
          "type": "object",
          "properties": {
            "id": {
              "type": "string"
            },
            "instanceId": {
              "type": "string"
            },
            "location": {
              "type": "string"
            },
            "worldId": {
              "type": "string"
            },
            "userCount": {
              "type": "integer",
              "minimum": 0,
              "maximum": 9007199254740991
            },
            "n_users": {
              "type": "integer",
              "minimum": 0,
              "maximum": 9007199254740991
            },
            "capacity": {
              "type": "integer",
              "minimum": 0,
              "maximum": 9007199254740991
            },
            "recommendedCapacity": {
              "type": "integer",
              "minimum": 0,
              "maximum": 9007199254740991
            },
            "full": {
              "default": false,
              "type": "boolean"
            },
            "hasCapacityForYou": {
              "type": "boolean"
            },
            "queueEnabled": {
              "type": "boolean"
            },
            "queueSize": {
              "type": "integer",
              "minimum": 0,
              "maximum": 9007199254740991
            },
            "calendarEntryId": {
              "type": [
                "string",
                "null"
              ]
            },
            "type": {
              "type": "string",
              "enum": [
                "friends",
                "group",
                "hidden",
                "private",
                "public"
              ]
            },
            "groupAccessType": {
              "default": "members",
              "type": "string",
              "enum": [
                "members",
                "plus",
                "public"
              ]
            },
            "region": {
              "type": "string",
              "enum": [
                "eu",
                "jp",
                "unknown",
                "us",
                "use",
                "usw",
                "usx"
              ]
            },
            "photonRegion": {
              "type": "string",
              "enum": [
                "eu",
                "jp",
                "unknown",
                "us",
                "use",
                "usw",
                "usx"
              ]
            },
            "canRequestInvite": {
              "default": true,
              "type": "boolean"
            },
            "tags": {
              "type": "array",
              "items": {
                "type": "string"
              }
            },
            "displayName": {
              "type": [
                "string",
                "null"
              ]
            },
            "shortName": {
              "anyOf": [
                {
                  "type": "string",
                  "minLength": 1
                },
                {
                  "type": "null"
                }
              ]
            },
            "name": {
              "type": "string",
              "minLength": 1
            }
          },
          "additionalProperties": {}
        },
        {
          "type": "null"
        }
      ]
    },
    "world": {
      "anyOf": [
        {
          "type": "object",
          "propertyNames": {
            "type": "string"
          },
          "additionalProperties": {}
        },
        {
          "type": "null"
        }
      ]
    },
    "group": {
      "anyOf": [
        {
          "type": "object",
          "propertyNames": {
            "type": "string"
          },
          "additionalProperties": {}
        },
        {
          "type": "null"
        }
      ]
    }
  },
  "required": [
    "friend",
    "profile",
    "location",
    "instance",
    "world",
    "group"
  ],
  "additionalProperties": false
}
```

### vrchat_friend_request
Request friendship by ID or exact display name. (write)

Input schema:

```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "type": "object",
  "properties": {
    "user": {
      "type": "string",
      "minLength": 1
    },
    "users": {
      "minItems": 1,
      "maxItems": 50,
      "type": "array",
      "items": {
        "type": "string",
        "minLength": 1
      }
    },
    "dryRun": {
      "type": "boolean"
    },
    "continueOnError": {
      "type": "boolean"
    },
    "retry": {
      "type": "object",
      "properties": {
        "maxAttempts": {
          "type": "integer",
          "minimum": 1,
          "maximum": 8
        },
        "baseDelayMs": {
          "type": "integer",
          "minimum": 0,
          "maximum": 60000
        },
        "maxDelayMs": {
          "type": "integer",
          "minimum": 0,
          "maximum": 120000
        }
      },
      "additionalProperties": false
    }
  },
  "additionalProperties": false
}
```

Output schema:

```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "type": "object",
  "properties": {
    "status": {
      "type": "string",
      "enum": [
        "completed",
        "dry_run"
      ]
    },
    "dryRun": {
      "type": "boolean"
    },
    "continueOnError": {
      "type": "boolean"
    },
    "totalTargets": {
      "type": "integer",
      "minimum": 0,
      "maximum": 9007199254740991
    },
    "sent": {
      "type": "integer",
      "minimum": 0,
      "maximum": 9007199254740991
    },
    "failed": {
      "type": "integer",
      "minimum": 0,
      "maximum": 9007199254740991
    },
    "skipped": {
      "type": "integer",
      "minimum": 0,
      "maximum": 9007199254740991
    },
    "stoppedAfterFailure": {
      "type": "boolean"
    },
    "results": {
      "type": "array",
      "items": {
        "type": "object",
        "properties": {
          "target": {
            "type": "string"
          },
          "userId": {
            "type": "string"
          },
          "displayName": {
            "type": "string"
          },
          "status": {
            "type": "string",
            "enum": [
              "sent",
              "failed",
              "skipped",
              "would_send"
            ]
          },
          "attempts": {
            "type": "integer",
            "minimum": 0,
            "maximum": 9007199254740991
          },
          "notification": {
            "type": "object",
            "propertyNames": {
              "type": "string"
            },
            "additionalProperties": {}
          },
          "data": {},
          "error": {
            "type": "string"
          }
        },
        "required": [
          "target",
          "status"
        ],
        "additionalProperties": false
      }
    }
  },
  "required": [
    "status",
    "dryRun",
    "continueOnError",
    "totalTargets",
    "sent",
    "failed",
    "skipped",
    "results"
  ],
  "additionalProperties": false
}
```

### vrchat_friends_list
List online friends. Set includeOffline for all. (read-only)

Input schema:

```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "type": "object",
  "properties": {
    "includeOffline": {
      "type": "boolean"
    },
    "pageSize": {
      "type": "integer",
      "minimum": 1,
      "maximum": 100
    },
    "maxPages": {
      "type": "integer",
      "minimum": 1,
      "maximum": 500
    },
    "maxItems": {
      "type": "integer",
      "minimum": 1,
      "maximum": 9007199254740991
    },
    "detailLevel": {
      "type": "string",
      "enum": [
        "summary",
        "full"
      ]
    }
  },
  "additionalProperties": false
}
```

Output schema:

```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "type": "object",
  "properties": {
    "includeOffline": {
      "type": "boolean"
    },
    "pageSize": {
      "type": "integer",
      "minimum": 1,
      "maximum": 9007199254740991
    },
    "maxPages": {
      "type": "integer",
      "minimum": 1,
      "maximum": 9007199254740991
    },
    "maxItems": {
      "type": "integer",
      "minimum": 1,
      "maximum": 9007199254740991
    },
    "totalFriends": {
      "type": "integer",
      "minimum": 0,
      "maximum": 9007199254740991
    },
    "truncated": {
      "type": "boolean"
    },
    "stale": {
      "type": "boolean"
    },
    "segments": {
      "type": "array",
      "items": {
        "type": "object",
        "properties": {
          "offline": {
            "type": "boolean"
          },
          "page": {
            "type": "object",
            "properties": {
              "pages": {
                "type": "integer",
                "minimum": 0,
                "maximum": 9007199254740991
              },
              "items": {
                "type": "integer",
                "minimum": 0,
                "maximum": 9007199254740991
              },
              "pageSize": {
                "type": "integer",
                "minimum": 1,
                "maximum": 9007199254740991
              },
              "offsetStart": {
                "type": "integer",
                "minimum": 0,
                "maximum": 9007199254740991
              },
              "truncated": {
                "type": "boolean"
              }
            },
            "required": [
              "pages",
              "items",
              "pageSize",
              "offsetStart",
              "truncated"
            ],
            "additionalProperties": false
          }
        },
        "required": [
          "offline"
        ],
        "additionalProperties": false
      }
    },
    "detailLevel": {
      "type": "string",
      "enum": [
        "summary",
        "full"
      ]
    },
    "friends": {
      "type": "array",
      "items": {
        "type": "object",
        "propertyNames": {
          "type": "string"
        },
        "additionalProperties": {}
      }
    }
  },
  "required": [
    "includeOffline",
    "pageSize",
    "maxPages",
    "totalFriends",
    "truncated",
    "stale",
    "segments",
    "detailLevel",
    "friends"
  ],
  "additionalProperties": false
}
```

### vrchat_friends_overview
Summarize friends by status and location with enriched world/group info. (read-only)

Input schema:

```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "type": "object",
  "properties": {
    "includeOffline": {
      "type": "boolean"
    },
    "status": {
      "anyOf": [
        {
          "type": "string",
          "minLength": 1
        },
        {
          "minItems": 1,
          "type": "array",
          "items": {
            "type": "string",
            "minLength": 1
          }
        }
      ]
    },
    "statusFilter": {
      "anyOf": [
        {
          "type": "string",
          "minLength": 1
        },
        {
          "minItems": 1,
          "type": "array",
          "items": {
            "type": "string",
            "minLength": 1
          }
        }
      ]
    },
    "minInstanceUserCount": {
      "type": "integer",
      "minimum": 0,
      "maximum": 9007199254740991
    },
    "instanceDetailLevel": {
      "type": "string",
      "enum": [
        "summary",
        "full"
      ]
    },
    "maxLocations": {
      "type": "integer",
      "minimum": 1,
      "maximum": 200
    }
  },
  "additionalProperties": false
}
```

Output schema:

```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "type": "object",
  "properties": {
    "includeOffline": {
      "type": "boolean"
    },
    "statusFilter": {
      "type": "array",
      "items": {
        "type": "string"
      }
    },
    "minInstanceUserCount": {
      "type": "integer",
      "minimum": 0,
      "maximum": 9007199254740991
    },
    "instanceDetailLevel": {
      "type": "string",
      "enum": [
        "summary",
        "full"
      ]
    },
    "totalFriends": {
      "type": "integer",
      "minimum": 0,
      "maximum": 9007199254740991
    },
    "onlineCount": {
      "type": "integer",
      "minimum": 0,
      "maximum": 9007199254740991
    },
    "offlineCount": {
      "type": "integer",
      "minimum": 0,
      "maximum": 9007199254740991
    },
    "statusCounts": {
      "type": "object",
      "propertyNames": {
        "type": "string"
      },
      "additionalProperties": {
        "type": "integer",
        "minimum": 0,
        "maximum": 9007199254740991
      }
    },
    "maxLocations": {
      "type": "integer",
      "minimum": 1,
      "maximum": 9007199254740991
    },
    "totalLocations": {
      "type": "integer",
      "minimum": 0,
      "maximum": 9007199254740991
    },
    "returnedLocations": {
      "type": "integer",
      "minimum": 0,
      "maximum": 9007199254740991
    },
    "omittedLocations": {
      "type": "integer",
      "minimum": 0,
      "maximum": 9007199254740991
    },
    "locationsTruncated": {
      "type": "boolean"
    },
    "totals": {
      "type": "object",
      "properties": {
        "all": {
          "type": "object",
          "properties": {
            "totalFriends": {
              "type": "integer",
              "minimum": 0,
              "maximum": 9007199254740991
            },
            "onlineCount": {
              "type": "integer",
              "minimum": 0,
              "maximum": 9007199254740991
            },
            "offlineCount": {
              "type": "integer",
              "minimum": 0,
              "maximum": 9007199254740991
            },
            "statusCounts": {
              "type": "object",
              "propertyNames": {
                "type": "string"
              },
              "additionalProperties": {
                "type": "integer",
                "minimum": 0,
                "maximum": 9007199254740991
              }
            }
          },
          "required": [
            "totalFriends",
            "onlineCount",
            "offlineCount",
            "statusCounts"
          ],
          "additionalProperties": false
        },
        "filtered": {
          "type": "object",
          "properties": {
            "totalFriends": {
              "type": "integer",
              "minimum": 0,
              "maximum": 9007199254740991
            },
            "onlineCount": {
              "type": "integer",
              "minimum": 0,
              "maximum": 9007199254740991
            },
            "offlineCount": {
              "type": "integer",
              "minimum": 0,
              "maximum": 9007199254740991
            },
            "statusCounts": {
              "type": "object",
              "propertyNames": {
                "type": "string"
              },
              "additionalProperties": {
                "type": "integer",
                "minimum": 0,
                "maximum": 9007199254740991
              }
            }
          },
          "required": [
            "totalFriends",
            "onlineCount",
            "offlineCount",
            "statusCounts"
          ],
          "additionalProperties": false
        }
      },
      "required": [
        "all",
        "filtered"
      ],
      "additionalProperties": false
    },
    "locations": {
      "type": "array",
      "items": {
        "type": "object",
        "properties": {
          "raw": {
            "type": [
              "string",
              "null"
            ]
          },
          "type": {
            "type": "string"
          },
          "worldId": {
            "type": "string"
          },
          "instanceId": {
            "type": "string"
          },
          "groupId": {
            "type": "string"
          },
          "accessType": {
            "type": "string"
          },
          "region": {
            "type": "string"
          },
          "worldName": {
            "type": "string"
          },
          "groupName": {
            "type": "string"
          },
          "groupShortCode": {
            "type": "string"
          },
          "location": {
            "type": "string"
          },
          "instance": {
            "anyOf": [
              {
                "type": "object",
                "properties": {
                  "id": {
                    "type": "string"
                  },
                  "instanceId": {
                    "type": "string"
                  },
                  "location": {
                    "type": "string"
                  },
                  "worldId": {
                    "type": "string"
                  },
                  "userCount": {
                    "type": "integer",
                    "minimum": 0,
                    "maximum": 9007199254740991
                  },
                  "n_users": {
                    "type": "integer",
                    "minimum": 0,
                    "maximum": 9007199254740991
                  },
                  "capacity": {
                    "type": "integer",
                    "minimum": 0,
                    "maximum": 9007199254740991
                  },
                  "recommendedCapacity": {
                    "type": "integer",
                    "minimum": 0,
                    "maximum": 9007199254740991
                  },
                  "full": {
                    "default": false,
                    "type": "boolean"
                  },
                  "hasCapacityForYou": {
                    "type": "boolean"
                  },
                  "queueEnabled": {
                    "type": "boolean"
                  },
                  "queueSize": {
                    "type": "integer",
                    "minimum": 0,
                    "maximum": 9007199254740991
                  },
                  "calendarEntryId": {
                    "type": [
                      "string",
                      "null"
                    ]
                  },
                  "type": {
                    "type": "string",
                    "enum": [
                      "friends",
                      "group",
                      "hidden",
                      "private",
                      "public"
                    ]
                  },
                  "groupAccessType": {
                    "default": "members",
                    "type": "string",
                    "enum": [
                      "members",
                      "plus",
                      "public"
                    ]
                  },
                  "region": {
                    "type": "string",
                    "enum": [
                      "eu",
                      "jp",
                      "unknown",
                      "us",
                      "use",
                      "usw",
                      "usx"
                    ]
                  },
                  "photonRegion": {
                    "type": "string",
                    "enum": [
                      "eu",
                      "jp",
                      "unknown",
                      "us",
                      "use",
                      "usw",
                      "usx"
                    ]
                  },
                  "canRequestInvite": {
                    "default": true,
                    "type": "boolean"
                  },
                  "tags": {
                    "type": "array",
                    "items": {
                      "type": "string"
                    }
                  },
                  "displayName": {
                    "type": [
                      "string",
                      "null"
                    ]
                  },
                  "shortName": {
                    "anyOf": [
                      {
                        "type": "string",
                        "minLength": 1
                      },
                      {
                        "type": "null"
                      }
                    ]
                  },
                  "name": {
                    "type": "string",
                    "minLength": 1
                  }
                },
                "additionalProperties": {}
              },
              {
                "type": "object",
                "propertyNames": {
                  "type": "string"
                },
                "additionalProperties": {}
              }
            ]
          },
          "friendCount": {
            "type": "integer",
            "minimum": 0,
            "maximum": 9007199254740991
          },
          "friends": {
            "type": "array",
            "items": {
              "type": "object",
              "properties": {
                "userId": {
                  "type": "string"
                },
                "displayName": {
                  "type": "string"
                },
                "status": {
                  "type": "string"
                }
              },
              "additionalProperties": false
            }
          }
        },
        "required": [
          "raw",
          "type",
          "location",
          "friendCount",
          "friends"
        ],
        "additionalProperties": false
      }
    },
    "truncated": {
      "type": "boolean"
    },
    "stale": {
      "type": "boolean"
    },
    "segments": {
      "type": "array",
      "items": {
        "type": "object",
        "properties": {
          "offline": {
            "type": "boolean"
          },
          "page": {
            "type": "object",
            "properties": {
              "pages": {
                "type": "integer",
                "minimum": 0,
                "maximum": 9007199254740991
              },
              "items": {
                "type": "integer",
                "minimum": 0,
                "maximum": 9007199254740991
              },
              "pageSize": {
                "type": "integer",
                "minimum": 1,
                "maximum": 9007199254740991
              },
              "offsetStart": {
                "type": "integer",
                "minimum": 0,
                "maximum": 9007199254740991
              },
              "truncated": {
                "type": "boolean"
              }
            },
            "required": [
              "pages",
              "items",
              "pageSize",
              "offsetStart",
              "truncated"
            ],
            "additionalProperties": false
          }
        },
        "required": [
          "offline"
        ],
        "additionalProperties": false
      }
    }
  },
  "required": [
    "includeOffline",
    "totalFriends",
    "onlineCount",
    "offlineCount",
    "statusCounts",
    "maxLocations",
    "totalLocations",
    "returnedLocations",
    "omittedLocations",
    "locationsTruncated",
    "totals",
    "locations",
    "truncated",
    "stale",
    "segments"
  ],
  "additionalProperties": false
}
```

### vrchat_friends_search
Search friends by display name. (read-only)

Input schema:

```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "type": "object",
  "properties": {
    "query": {
      "type": "string"
    },
    "maxResults": {
      "type": "integer",
      "minimum": 1,
      "maximum": 9007199254740991
    },
    "includeOffline": {
      "type": "boolean"
    }
  },
  "required": [
    "query"
  ],
  "additionalProperties": false
}
```

Output schema:

```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "type": "object",
  "properties": {
    "query": {
      "type": "string"
    },
    "includeOffline": {
      "type": "boolean"
    },
    "totalFriends": {
      "type": "integer",
      "minimum": 0,
      "maximum": 9007199254740991
    },
    "matches": {
      "type": "array",
      "items": {
        "type": "object",
        "properties": {
          "userId": {
            "type": "string"
          },
          "displayName": {
            "type": "string"
          },
          "location": {
            "type": "string"
          },
          "status": {
            "type": "string"
          },
          "matchScore": {
            "type": "integer",
            "minimum": 0,
            "maximum": 9007199254740991
          },
          "matchType": {
            "type": "string"
          }
        },
        "required": [
          "userId",
          "displayName",
          "matchScore",
          "matchType"
        ],
        "additionalProperties": false
      }
    }
  },
  "required": [
    "query",
    "includeOffline",
    "totalFriends",
    "matches"
  ],
  "additionalProperties": false
}
```

### vrchat_gallery_image_delete
Delete one of your gallery images by file ID. Check references first to avoid breaking posts or events. (write, destructive)

Input schema:

```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "type": "object",
  "properties": {
    "fileId": {
      "type": "string",
      "minLength": 1,
      "pattern": "^file_[A-Za-z0-9-]+$",
      "description": "Exact fileId from vrchat_gallery_images."
    }
  },
  "required": [
    "fileId"
  ],
  "additionalProperties": false
}
```

Output schema:

```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "type": "object",
  "properties": {
    "fileId": {
      "type": "string"
    },
    "status": {
      "type": "string",
      "const": "deleted"
    }
  },
  "required": [
    "fileId",
    "status"
  ],
  "additionalProperties": false
}
```

### vrchat_gallery_image_upload
Upload a validated static PNG to the signed-in VRChat account gallery. This does not attach the image to a group post or event. (write)

Input schema:

```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "type": "object",
  "properties": {
    "imagePath": {
      "type": "string",
      "minLength": 1,
      "description": "Absolute path under uploads.allowedRoots. Static PNG, 65-2048 px per side, up to 10 MiB."
    }
  },
  "required": [
    "imagePath"
  ],
  "additionalProperties": false
}
```

Output schema:

```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "type": "object",
  "properties": {
    "fileId": {
      "type": "string"
    },
    "ownerId": {
      "type": "string"
    },
    "name": {
      "type": "string"
    },
    "mimeType": {
      "type": "string"
    },
    "extension": {
      "type": "string"
    },
    "version": {
      "type": "integer",
      "minimum": -9007199254740991,
      "maximum": 9007199254740991
    },
    "image": {
      "type": "object",
      "properties": {
        "fileName": {
          "type": "string"
        },
        "byteSize": {
          "type": "integer",
          "exclusiveMinimum": 0,
          "maximum": 9007199254740991
        },
        "width": {
          "type": "integer",
          "minimum": 65,
          "maximum": 2048
        },
        "height": {
          "type": "integer",
          "minimum": 65,
          "maximum": 2048
        }
      },
      "required": [
        "fileName",
        "byteSize",
        "width",
        "height"
      ],
      "additionalProperties": false
    }
  },
  "required": [
    "fileId",
    "image"
  ],
  "additionalProperties": false
}
```

### vrchat_gallery_images
List your full gallery with IDs for attaching images. (read-only)

Input schema:

```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "type": "object",
  "properties": {},
  "additionalProperties": false
}
```

Output schema:

```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "type": "object",
  "properties": {
    "images": {
      "type": "array",
      "items": {
        "type": "object",
        "properties": {
          "fileId": {
            "type": "string",
            "minLength": 1
          },
          "name": {
            "type": "string"
          },
          "ownerId": {
            "type": "string"
          },
          "imageUrl": {
            "type": "string"
          }
        },
        "required": [
          "fileId"
        ],
        "additionalProperties": false
      }
    },
    "total": {
      "type": "integer",
      "minimum": 0,
      "maximum": 9007199254740991
    }
  },
  "required": [
    "images",
    "total"
  ],
  "additionalProperties": false
}
```

### vrchat_group_event_get
Get a single group calendar event. (read-only)

Input schema:

```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "type": "object",
  "properties": {
    "fields": {
      "type": "array",
      "items": {
        "type": "string"
      }
    },
    "compact": {
      "type": "boolean"
    },
    "maxArrayLength": {
      "type": "integer",
      "exclusiveMinimum": 0,
      "maximum": 9007199254740991
    },
    "groupId": {
      "type": "string"
    },
    "shortCode": {
      "type": "string"
    },
    "calendarId": {
      "type": "string"
    }
  },
  "required": [
    "calendarId"
  ],
  "additionalProperties": false
}
```

Output schema:

```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "type": "object",
  "properties": {
    "groupId": {
      "type": "string"
    },
    "calendarId": {
      "type": "string"
    },
    "stale": {
      "type": "boolean"
    },
    "event": {
      "anyOf": [
        {
          "type": "object",
          "propertyNames": {
            "type": "string"
          },
          "additionalProperties": {}
        },
        {
          "type": "null"
        }
      ]
    }
  },
  "required": [
    "groupId",
    "calendarId",
    "stale"
  ],
  "additionalProperties": false
}
```

### vrchat_group_event_next
Get the next upcoming calendar event for a group. (read-only)

Input schema:

```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "type": "object",
  "properties": {
    "fields": {
      "type": "array",
      "items": {
        "type": "string"
      }
    },
    "compact": {
      "type": "boolean"
    },
    "maxArrayLength": {
      "type": "integer",
      "exclusiveMinimum": 0,
      "maximum": 9007199254740991
    },
    "groupId": {
      "type": "string"
    },
    "shortCode": {
      "type": "string"
    }
  },
  "additionalProperties": false
}
```

Output schema:

```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "type": "object",
  "properties": {
    "groupId": {
      "type": "string"
    },
    "stale": {
      "type": "boolean"
    },
    "event": {
      "anyOf": [
        {
          "type": "object",
          "propertyNames": {
            "type": "string"
          },
          "additionalProperties": {}
        },
        {
          "type": "null"
        }
      ]
    }
  },
  "required": [
    "groupId",
    "stale"
  ],
  "additionalProperties": false
}
```

### vrchat_group_events_list
List group calendar events. (read-only)

Input schema:

```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "type": "object",
  "properties": {
    "fields": {
      "type": "array",
      "items": {
        "type": "string"
      }
    },
    "compact": {
      "type": "boolean"
    },
    "maxArrayLength": {
      "type": "integer",
      "exclusiveMinimum": 0,
      "maximum": 9007199254740991
    },
    "groupId": {
      "type": "string"
    },
    "shortCode": {
      "type": "string"
    },
    "date": {
      "type": "string"
    },
    "pageSize": {
      "type": "integer",
      "minimum": 1,
      "maximum": 100
    },
    "maxPages": {
      "type": "integer",
      "minimum": 1,
      "maximum": 100
    },
    "maxItems": {
      "type": "integer",
      "minimum": 1,
      "maximum": 9007199254740991
    }
  },
  "additionalProperties": false
}
```

Output schema:

```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "type": "object",
  "properties": {
    "groupId": {
      "type": "string"
    },
    "date": {
      "type": "string"
    },
    "pageSize": {
      "type": "integer",
      "minimum": 1,
      "maximum": 9007199254740991
    },
    "maxPages": {
      "type": "integer",
      "minimum": 1,
      "maximum": 9007199254740991
    },
    "maxItems": {
      "type": "integer",
      "minimum": 1,
      "maximum": 9007199254740991
    },
    "totalEvents": {
      "type": "integer",
      "minimum": 0,
      "maximum": 9007199254740991
    },
    "truncated": {
      "type": "boolean"
    },
    "stale": {
      "type": "boolean"
    },
    "page": {
      "type": "object",
      "properties": {
        "pages": {
          "type": "integer",
          "minimum": 0,
          "maximum": 9007199254740991
        },
        "items": {
          "type": "integer",
          "minimum": 0,
          "maximum": 9007199254740991
        },
        "pageSize": {
          "type": "integer",
          "minimum": 1,
          "maximum": 9007199254740991
        },
        "offsetStart": {
          "type": "integer",
          "minimum": 0,
          "maximum": 9007199254740991
        },
        "truncated": {
          "type": "boolean"
        }
      },
      "required": [
        "pages",
        "items",
        "pageSize",
        "offsetStart",
        "truncated"
      ],
      "additionalProperties": false
    },
    "events": {
      "type": "array",
      "items": {
        "type": "object",
        "propertyNames": {
          "type": "string"
        },
        "additionalProperties": {}
      }
    }
  },
  "required": [
    "groupId",
    "pageSize",
    "maxPages",
    "maxItems",
    "totalEvents",
    "truncated",
    "stale",
    "events"
  ],
  "additionalProperties": false
}
```

### vrchat_group_events_upcoming
List upcoming group events in a time window. (read-only)

Input schema:

```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "type": "object",
  "properties": {
    "fields": {
      "type": "array",
      "items": {
        "type": "string"
      }
    },
    "compact": {
      "type": "boolean"
    },
    "maxArrayLength": {
      "type": "integer",
      "exclusiveMinimum": 0,
      "maximum": 9007199254740991
    },
    "groupId": {
      "type": "string"
    },
    "shortCode": {
      "type": "string"
    },
    "from": {
      "type": "string"
    },
    "windowHours": {
      "type": "integer",
      "minimum": 1,
      "maximum": 168
    },
    "pageSize": {
      "type": "integer",
      "minimum": 1,
      "maximum": 100
    },
    "maxPages": {
      "type": "integer",
      "minimum": 1,
      "maximum": 100
    },
    "maxItems": {
      "type": "integer",
      "minimum": 1,
      "maximum": 9007199254740991
    }
  },
  "additionalProperties": false
}
```

Output schema:

```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "type": "object",
  "properties": {
    "groupId": {
      "type": "string"
    },
    "from": {
      "type": "string"
    },
    "to": {
      "type": "string"
    },
    "windowHours": {
      "type": "integer",
      "minimum": 1,
      "maximum": 9007199254740991
    },
    "pageSize": {
      "type": "integer",
      "minimum": 1,
      "maximum": 9007199254740991
    },
    "maxPages": {
      "type": "integer",
      "minimum": 1,
      "maximum": 9007199254740991
    },
    "maxItems": {
      "type": "integer",
      "minimum": 1,
      "maximum": 9007199254740991
    },
    "totalEvents": {
      "type": "integer",
      "minimum": 0,
      "maximum": 9007199254740991
    },
    "truncated": {
      "type": "boolean"
    },
    "stale": {
      "type": "boolean"
    },
    "segments": {
      "type": "array",
      "items": {
        "type": "object",
        "properties": {
          "date": {
            "type": "string"
          },
          "page": {
            "type": "object",
            "properties": {
              "pages": {
                "type": "integer",
                "minimum": 0,
                "maximum": 9007199254740991
              },
              "items": {
                "type": "integer",
                "minimum": 0,
                "maximum": 9007199254740991
              },
              "pageSize": {
                "type": "integer",
                "minimum": 1,
                "maximum": 9007199254740991
              },
              "offsetStart": {
                "type": "integer",
                "minimum": 0,
                "maximum": 9007199254740991
              },
              "truncated": {
                "type": "boolean"
              }
            },
            "required": [
              "pages",
              "items",
              "pageSize",
              "offsetStart",
              "truncated"
            ],
            "additionalProperties": false
          }
        },
        "required": [
          "date"
        ],
        "additionalProperties": false
      }
    },
    "events": {
      "type": "array",
      "items": {
        "type": "object",
        "propertyNames": {
          "type": "string"
        },
        "additionalProperties": {}
      }
    }
  },
  "required": [
    "groupId",
    "from",
    "to",
    "windowHours",
    "pageSize",
    "maxPages",
    "maxItems",
    "totalEvents",
    "truncated",
    "stale",
    "segments",
    "events"
  ],
  "additionalProperties": false
}
```

### vrchat_group_instances_overview
Summarize active group instances. (read-only)

Input schema:

```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "type": "object",
  "properties": {
    "groupId": {
      "type": "string"
    },
    "shortCode": {
      "type": "string"
    },
    "maxInstances": {
      "type": "integer",
      "minimum": 1,
      "maximum": 200
    }
  },
  "additionalProperties": false
}
```

Output schema:

```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "type": "object",
  "properties": {
    "groupId": {
      "type": "string"
    },
    "totalInstances": {
      "type": "integer",
      "minimum": 0,
      "maximum": 9007199254740991
    },
    "totalMembers": {
      "type": "integer",
      "minimum": 0,
      "maximum": 9007199254740991
    },
    "stale": {
      "type": "boolean"
    },
    "instances": {
      "type": "array",
      "items": {
        "type": "object",
        "properties": {
          "worldId": {
            "type": "string"
          },
          "worldName": {
            "type": "string"
          },
          "instanceId": {
            "type": "string"
          },
          "location": {
            "type": "string"
          },
          "memberCount": {
            "type": "integer",
            "minimum": 0,
            "maximum": 9007199254740991
          }
        },
        "required": [
          "instanceId",
          "memberCount"
        ],
        "additionalProperties": false
      }
    }
  },
  "required": [
    "groupId",
    "totalInstances",
    "totalMembers",
    "stale",
    "instances"
  ],
  "additionalProperties": false
}
```

### vrchat_group_invite
Invite users by ID or exact name to a group by ID or short code. confirmOverrideBlock=true overrides an existing block. (write)

Input schema:

```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "type": "object",
  "properties": {
    "user": {
      "type": "string",
      "minLength": 1
    },
    "users": {
      "minItems": 1,
      "maxItems": 50,
      "type": "array",
      "items": {
        "type": "string",
        "minLength": 1
      }
    },
    "dryRun": {
      "type": "boolean"
    },
    "continueOnError": {
      "type": "boolean"
    },
    "retry": {
      "type": "object",
      "properties": {
        "maxAttempts": {
          "type": "integer",
          "minimum": 1,
          "maximum": 8
        },
        "baseDelayMs": {
          "type": "integer",
          "minimum": 0,
          "maximum": 60000
        },
        "maxDelayMs": {
          "type": "integer",
          "minimum": 0,
          "maximum": 120000
        }
      },
      "additionalProperties": false
    },
    "groupId": {
      "type": "string"
    },
    "shortCode": {
      "type": "string"
    },
    "confirmOverrideBlock": {
      "default": false,
      "type": "boolean"
    }
  },
  "additionalProperties": false
}
```

Output schema:

```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "type": "object",
  "properties": {
    "status": {
      "type": "string",
      "enum": [
        "completed",
        "dry_run"
      ]
    },
    "dryRun": {
      "type": "boolean"
    },
    "continueOnError": {
      "type": "boolean"
    },
    "totalTargets": {
      "type": "integer",
      "minimum": 0,
      "maximum": 9007199254740991
    },
    "sent": {
      "type": "integer",
      "minimum": 0,
      "maximum": 9007199254740991
    },
    "failed": {
      "type": "integer",
      "minimum": 0,
      "maximum": 9007199254740991
    },
    "skipped": {
      "type": "integer",
      "minimum": 0,
      "maximum": 9007199254740991
    },
    "stoppedAfterFailure": {
      "type": "boolean"
    },
    "results": {
      "type": "array",
      "items": {
        "type": "object",
        "properties": {
          "target": {
            "type": "string"
          },
          "userId": {
            "type": "string"
          },
          "displayName": {
            "type": "string"
          },
          "status": {
            "type": "string",
            "enum": [
              "sent",
              "failed",
              "skipped",
              "would_send"
            ]
          },
          "attempts": {
            "type": "integer",
            "minimum": 0,
            "maximum": 9007199254740991
          },
          "notification": {
            "type": "object",
            "propertyNames": {
              "type": "string"
            },
            "additionalProperties": {}
          },
          "data": {},
          "error": {
            "type": "string"
          }
        },
        "required": [
          "target",
          "status"
        ],
        "additionalProperties": false
      }
    },
    "groupId": {
      "type": "string"
    }
  },
  "required": [
    "status",
    "dryRun",
    "continueOnError",
    "totalTargets",
    "sent",
    "failed",
    "skipped",
    "results",
    "groupId"
  ],
  "additionalProperties": false
}
```

### vrchat_group_members
Page members or use view=all. Check incomplete and confirm absence with getGroupMember. (read-only)

Input schema:

```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "type": "object",
  "properties": {
    "groupId": {
      "type": "string",
      "description": "Group ID or use shortCode."
    },
    "shortCode": {
      "type": "string",
      "description": "Exact code if omitting groupId."
    },
    "roleId": {
      "type": "string",
      "description": "Filter by role."
    },
    "sort": {
      "type": "string",
      "description": "Full lists default to joinedAt:asc."
    },
    "view": {
      "description": "One page or a snapshot of up to 10,000 rows.",
      "default": "page",
      "type": "string",
      "enum": [
        "page",
        "all"
      ]
    },
    "pageSize": {
      "type": "integer",
      "minimum": 1,
      "maximum": 100,
      "description": "Rows for view=page only."
    },
    "offset": {
      "type": "integer",
      "minimum": 0,
      "maximum": 9007199254740991,
      "description": "Offset for view=page only."
    }
  },
  "additionalProperties": false
}
```

Output schema:

```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "type": "object",
  "properties": {
    "groupId": {
      "type": "string"
    },
    "view": {
      "type": "string",
      "enum": [
        "page",
        "all"
      ]
    },
    "returnedMembers": {
      "type": "integer",
      "minimum": 0,
      "maximum": 9007199254740991,
      "description": "Unique user count."
    },
    "truncated": {
      "type": "boolean"
    },
    "incomplete": {
      "type": "boolean",
      "description": "Row cap or lost rows in view=all."
    },
    "duplicateRows": {
      "type": "integer",
      "minimum": 0,
      "maximum": 9007199254740991,
      "description": "Rows with a repeated user ID."
    },
    "missingUserIdRows": {
      "type": "integer",
      "minimum": 0,
      "maximum": 9007199254740991,
      "description": "Rows without a usable user ID."
    },
    "stale": {
      "type": "boolean"
    },
    "page": {
      "type": "object",
      "properties": {
        "pages": {
          "type": "integer",
          "minimum": 0,
          "maximum": 9007199254740991
        },
        "items": {
          "type": "integer",
          "minimum": 0,
          "maximum": 9007199254740991
        },
        "pageSize": {
          "type": "integer",
          "minimum": 1,
          "maximum": 9007199254740991
        },
        "offsetStart": {
          "type": "integer",
          "minimum": 0,
          "maximum": 9007199254740991
        },
        "truncated": {
          "type": "boolean"
        }
      },
      "required": [
        "pages",
        "items",
        "pageSize",
        "offsetStart",
        "truncated"
      ],
      "additionalProperties": false
    },
    "members": {
      "type": "array",
      "items": {
        "type": "object",
        "properties": {
          "userId": {
            "type": "string"
          },
          "displayName": {
            "type": "string"
          }
        },
        "required": [
          "userId"
        ],
        "additionalProperties": false
      }
    }
  },
  "required": [
    "groupId",
    "view",
    "returnedMembers",
    "truncated",
    "stale",
    "members"
  ],
  "additionalProperties": false
}
```

### vrchat_group_post_create
Post to a group. Set sendNotification to alert members. (write)

Input schema:

```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "type": "object",
  "properties": {
    "title": {
      "type": "string",
      "minLength": 1,
      "description": "Post title."
    },
    "text": {
      "type": "string",
      "minLength": 1,
      "description": "Post body text."
    },
    "visibility": {
      "type": "string",
      "enum": [
        "group",
        "public"
      ],
      "description": "Members only or public group page."
    },
    "roleIds": {
      "type": "array",
      "items": {
        "type": "string"
      },
      "description": "Optional role restrictions."
    },
    "imageId": {
      "type": "string",
      "description": "Uploaded image file ID."
    },
    "sendNotification": {
      "description": "Notify members (default false).",
      "default": false,
      "type": "boolean"
    },
    "groupId": {
      "type": "string",
      "description": "Group ID or use shortCode."
    },
    "shortCode": {
      "type": "string",
      "description": "Exact code if omitting groupId."
    }
  },
  "required": [
    "title",
    "text",
    "visibility"
  ],
  "additionalProperties": false
}
```

Output schema:

```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "type": "object",
  "properties": {
    "status": {
      "type": "string",
      "enum": [
        "created",
        "updated",
        "deleted"
      ]
    },
    "groupId": {
      "type": "string"
    },
    "postId": {
      "type": "string"
    },
    "mergedFromExisting": {
      "type": "boolean"
    },
    "post": {
      "anyOf": [
        {
          "type": "object",
          "properties": {
            "id": {
              "type": "string"
            },
            "title": {
              "type": "string"
            },
            "text": {
              "type": "string"
            },
            "createdAt": {
              "type": "string"
            },
            "updatedAt": {
              "type": "string"
            },
            "authorId": {
              "type": "string"
            },
            "visibility": {
              "type": "string"
            },
            "roleIds": {
              "type": "array",
              "items": {
                "type": "string"
              }
            },
            "imageId": {
              "type": "string"
            }
          },
          "required": [
            "id"
          ],
          "additionalProperties": false
        },
        {
          "type": "null"
        }
      ]
    }
  },
  "required": [
    "status",
    "groupId"
  ],
  "additionalProperties": false
}
```

### vrchat_group_post_delete
Delete a group post. Sent notices remain. (write, destructive)

Input schema:

```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "type": "object",
  "properties": {
    "groupId": {
      "type": "string",
      "description": "Group ID or use shortCode."
    },
    "shortCode": {
      "type": "string",
      "description": "Exact code if omitting groupId."
    },
    "postId": {
      "type": "string",
      "description": "Post ID to delete."
    }
  },
  "required": [
    "postId"
  ],
  "additionalProperties": false
}
```

Output schema:

```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "type": "object",
  "properties": {
    "status": {
      "type": "string",
      "enum": [
        "created",
        "updated",
        "deleted"
      ]
    },
    "groupId": {
      "type": "string"
    },
    "postId": {
      "type": "string"
    },
    "mergedFromExisting": {
      "type": "boolean"
    },
    "post": {
      "anyOf": [
        {
          "type": "object",
          "properties": {
            "id": {
              "type": "string"
            },
            "title": {
              "type": "string"
            },
            "text": {
              "type": "string"
            },
            "createdAt": {
              "type": "string"
            },
            "updatedAt": {
              "type": "string"
            },
            "authorId": {
              "type": "string"
            },
            "visibility": {
              "type": "string"
            },
            "roleIds": {
              "type": "array",
              "items": {
                "type": "string"
              }
            },
            "imageId": {
              "type": "string"
            }
          },
          "required": [
            "id"
          ],
          "additionalProperties": false
        },
        {
          "type": "null"
        }
      ]
    }
  },
  "required": [
    "status",
    "groupId"
  ],
  "additionalProperties": false
}
```

### vrchat_group_post_update
Edit a group post. Only the newest 300 retain omitted fields. Older posts require title, text and visibility and may lose roles or images. Use roleIds=[] to clear roles and sendNotification=true to notify again. (write)

Input schema:

```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "type": "object",
  "properties": {
    "title": {
      "type": "string",
      "minLength": 1,
      "description": "Post title."
    },
    "text": {
      "type": "string",
      "minLength": 1,
      "description": "Post body text."
    },
    "visibility": {
      "type": "string",
      "enum": [
        "group",
        "public"
      ],
      "description": "Members only or public group page."
    },
    "roleIds": {
      "type": "array",
      "items": {
        "type": "string"
      },
      "description": "Omit to keep roles or pass [] to clear."
    },
    "imageId": {
      "description": "Omit to keep image or null to remove.",
      "type": [
        "string",
        "null"
      ]
    },
    "sendNotification": {
      "description": "Notify again (default false).",
      "default": false,
      "type": "boolean"
    },
    "groupId": {
      "type": "string",
      "description": "Group ID or use shortCode."
    },
    "shortCode": {
      "type": "string",
      "description": "Exact code if omitting groupId."
    },
    "postId": {
      "type": "string",
      "description": "Post ID from vrchat_group_posts_recent."
    }
  },
  "required": [
    "postId"
  ],
  "additionalProperties": false
}
```

Output schema:

```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "type": "object",
  "properties": {
    "status": {
      "type": "string",
      "enum": [
        "created",
        "updated",
        "deleted"
      ]
    },
    "groupId": {
      "type": "string"
    },
    "postId": {
      "type": "string"
    },
    "mergedFromExisting": {
      "type": "boolean"
    },
    "post": {
      "anyOf": [
        {
          "type": "object",
          "properties": {
            "id": {
              "type": "string"
            },
            "title": {
              "type": "string"
            },
            "text": {
              "type": "string"
            },
            "createdAt": {
              "type": "string"
            },
            "updatedAt": {
              "type": "string"
            },
            "authorId": {
              "type": "string"
            },
            "visibility": {
              "type": "string"
            },
            "roleIds": {
              "type": "array",
              "items": {
                "type": "string"
              }
            },
            "imageId": {
              "type": "string"
            }
          },
          "required": [
            "id"
          ],
          "additionalProperties": false
        },
        {
          "type": "null"
        }
      ]
    }
  },
  "required": [
    "status",
    "groupId"
  ],
  "additionalProperties": false
}
```

### vrchat_group_posts_recent
List recent posts for a group. (read-only)

Input schema:

```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "type": "object",
  "properties": {
    "groupId": {
      "type": "string"
    },
    "shortCode": {
      "type": "string"
    },
    "publicOnly": {
      "type": "boolean"
    },
    "pageSize": {
      "type": "integer",
      "minimum": 1,
      "maximum": 100
    },
    "maxPages": {
      "type": "integer",
      "minimum": 1,
      "maximum": 100
    },
    "maxItems": {
      "type": "integer",
      "minimum": 1,
      "maximum": 9007199254740991
    }
  },
  "additionalProperties": false
}
```

Output schema:

```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "type": "object",
  "properties": {
    "groupId": {
      "type": "string"
    },
    "pageSize": {
      "type": "integer",
      "minimum": 1,
      "maximum": 9007199254740991
    },
    "maxPages": {
      "type": "integer",
      "minimum": 1,
      "maximum": 9007199254740991
    },
    "totalPosts": {
      "type": "integer",
      "minimum": 0,
      "maximum": 9007199254740991
    },
    "truncated": {
      "type": "boolean"
    },
    "stale": {
      "type": "boolean"
    },
    "page": {
      "type": "object",
      "properties": {
        "pages": {
          "type": "integer",
          "minimum": 0,
          "maximum": 9007199254740991
        },
        "items": {
          "type": "integer",
          "minimum": 0,
          "maximum": 9007199254740991
        },
        "pageSize": {
          "type": "integer",
          "minimum": 1,
          "maximum": 9007199254740991
        },
        "offsetStart": {
          "type": "integer",
          "minimum": 0,
          "maximum": 9007199254740991
        },
        "truncated": {
          "type": "boolean"
        }
      },
      "required": [
        "pages",
        "items",
        "pageSize",
        "offsetStart",
        "truncated"
      ],
      "additionalProperties": false
    },
    "posts": {
      "type": "array",
      "items": {
        "type": "object",
        "properties": {
          "id": {
            "type": "string"
          },
          "title": {
            "type": "string"
          },
          "text": {
            "type": "string"
          },
          "createdAt": {
            "type": "string"
          },
          "updatedAt": {
            "type": "string"
          },
          "authorId": {
            "type": "string"
          },
          "visibility": {
            "type": "string"
          },
          "roleIds": {
            "type": "array",
            "items": {
              "type": "string"
            }
          },
          "imageId": {
            "type": "string"
          }
        },
        "required": [
          "id"
        ],
        "additionalProperties": false
      }
    }
  },
  "required": [
    "groupId",
    "pageSize",
    "maxPages",
    "totalPosts",
    "truncated",
    "stale",
    "posts"
  ],
  "additionalProperties": false
}
```

### vrchat_group_profile
Get a group profile by groupId or shortCode. (read-only)

Input schema:

```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "type": "object",
  "properties": {
    "fields": {
      "type": "array",
      "items": {
        "type": "string"
      }
    },
    "compact": {
      "type": "boolean"
    },
    "maxArrayLength": {
      "type": "integer",
      "exclusiveMinimum": 0,
      "maximum": 9007199254740991
    },
    "groupId": {
      "type": "string"
    },
    "shortCode": {
      "type": "string"
    }
  },
  "additionalProperties": false
}
```

Output schema:

```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "type": "object",
  "properties": {
    "groupId": {
      "type": "string"
    },
    "stale": {
      "type": "boolean"
    },
    "group": {
      "type": "object",
      "propertyNames": {
        "type": "string"
      },
      "additionalProperties": {}
    }
  },
  "required": [
    "groupId",
    "stale",
    "group"
  ],
  "additionalProperties": false
}
```

### vrchat_group_roles
List group roles or role templates with compact fields. (read-only)

Input schema:

```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "type": "object",
  "properties": {
    "view": {
      "default": "roles",
      "type": "string",
      "enum": [
        "roles",
        "templates"
      ]
    },
    "groupId": {
      "type": "string"
    },
    "shortCode": {
      "type": "string"
    }
  },
  "required": [
    "view"
  ],
  "additionalProperties": false
}
```

Output schema:

```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "type": "object",
  "properties": {
    "view": {
      "type": "string"
    },
    "groupId": {
      "type": "string"
    },
    "totalRoles": {
      "type": "integer",
      "minimum": 0,
      "maximum": 9007199254740991
    },
    "roles": {
      "type": "array",
      "items": {
        "type": "object",
        "properties": {
          "roleId": {
            "type": "string"
          },
          "name": {
            "type": "string"
          },
          "description": {
            "type": "string"
          },
          "order": {
            "type": "integer",
            "minimum": -9007199254740991,
            "maximum": 9007199254740991
          },
          "permissions": {
            "type": "array",
            "items": {
              "type": "string",
              "enum": [
                "*",
                "group-announcement-manage",
                "group-audit-view",
                "group-bans-manage",
                "group-calendar-manage",
                "group-data-manage",
                "group-default-role-manage",
                "group-galleries-manage",
                "group-instance-age-gated-create",
                "group-instance-announcement-create",
                "group-instance-bypass-avatar-performance",
                "group-instance-calendar-link",
                "group-instance-join",
                "group-instance-manage",
                "group-instance-moderate",
                "group-instance-open-create",
                "group-instance-plus-create",
                "group-instance-plus-portal",
                "group-instance-plus-portal-unlocked",
                "group-instance-public-create",
                "group-instance-queue-priority",
                "group-instance-restricted-create",
                "group-invites-manage",
                "group-members-manage",
                "group-members-remove",
                "group-members-viewall",
                "group-roles-assign",
                "group-roles-manage"
              ]
            }
          },
          "isManagementRole": {
            "type": "boolean"
          },
          "isSelfAssignable": {
            "type": "boolean"
          }
        },
        "required": [
          "roleId"
        ],
        "additionalProperties": false
      }
    },
    "templates": {
      "type": "object",
      "propertyNames": {
        "type": "string"
      },
      "additionalProperties": {
        "type": "object",
        "properties": {
          "basePermissions": {
            "type": "array",
            "items": {
              "type": "string",
              "enum": [
                "*",
                "group-announcement-manage",
                "group-audit-view",
                "group-bans-manage",
                "group-calendar-manage",
                "group-data-manage",
                "group-default-role-manage",
                "group-galleries-manage",
                "group-instance-age-gated-create",
                "group-instance-announcement-create",
                "group-instance-bypass-avatar-performance",
                "group-instance-calendar-link",
                "group-instance-join",
                "group-instance-manage",
                "group-instance-moderate",
                "group-instance-open-create",
                "group-instance-plus-create",
                "group-instance-plus-portal",
                "group-instance-plus-portal-unlocked",
                "group-instance-public-create",
                "group-instance-queue-priority",
                "group-instance-restricted-create",
                "group-invites-manage",
                "group-members-manage",
                "group-members-remove",
                "group-members-viewall",
                "group-roles-assign",
                "group-roles-manage"
              ]
            }
          },
          "description": {
            "type": "string"
          },
          "name": {
            "type": "string"
          },
          "roles": {
            "type": "array",
            "items": {
              "type": "object",
              "properties": {
                "description": {
                  "type": "string"
                },
                "isAddedOnJoin": {
                  "default": false,
                  "type": "boolean"
                },
                "name": {
                  "type": "string"
                },
                "permissions": {
                  "type": "array",
                  "items": {
                    "type": "string",
                    "enum": [
                      "*",
                      "group-announcement-manage",
                      "group-audit-view",
                      "group-bans-manage",
                      "group-calendar-manage",
                      "group-data-manage",
                      "group-default-role-manage",
                      "group-galleries-manage",
                      "group-instance-age-gated-create",
                      "group-instance-announcement-create",
                      "group-instance-bypass-avatar-performance",
                      "group-instance-calendar-link",
                      "group-instance-join",
                      "group-instance-manage",
                      "group-instance-moderate",
                      "group-instance-open-create",
                      "group-instance-plus-create",
                      "group-instance-plus-portal",
                      "group-instance-plus-portal-unlocked",
                      "group-instance-public-create",
                      "group-instance-queue-priority",
                      "group-instance-restricted-create",
                      "group-invites-manage",
                      "group-members-manage",
                      "group-members-remove",
                      "group-members-viewall",
                      "group-roles-assign",
                      "group-roles-manage"
                    ]
                  }
                }
              },
              "required": [
                "description",
                "isAddedOnJoin",
                "name",
                "permissions"
              ],
              "additionalProperties": {}
            }
          }
        },
        "additionalProperties": {}
      }
    }
  },
  "required": [
    "view"
  ],
  "additionalProperties": false
}
```

### vrchat_group_roles_manage
Assign/remove member roles or create/update/delete group role definitions. (write, destructive)

Input schema:

```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "type": "object",
  "properties": {
    "action": {
      "type": "string",
      "enum": [
        "assign_member_role",
        "remove_member_role",
        "create_role",
        "update_role",
        "delete_role"
      ]
    },
    "groupId": {
      "description": "Group ID or use shortCode.",
      "type": "string"
    },
    "shortCode": {
      "description": "Exact code if omitting groupId.",
      "type": "string"
    },
    "userId": {
      "description": "Required to assign or remove a member role.",
      "type": "string"
    },
    "groupRoleId": {
      "description": "Existing role ID, required except for create_role.",
      "type": "string"
    },
    "roleId": {
      "description": "Optional ID for a new role. Only for create_role.",
      "type": "string"
    },
    "name": {
      "description": "Name for create or update.",
      "type": "string"
    },
    "description": {
      "description": "Description for create or update.",
      "type": "string"
    },
    "permissions": {
      "description": "Replace all permissions. group-members-remove and group-bans-manage each require group-members-manage.",
      "type": "array",
      "items": {
        "type": "string",
        "enum": [
          "*",
          "group-announcement-manage",
          "group-audit-view",
          "group-bans-manage",
          "group-calendar-manage",
          "group-data-manage",
          "group-default-role-manage",
          "group-galleries-manage",
          "group-instance-age-gated-create",
          "group-instance-announcement-create",
          "group-instance-bypass-avatar-performance",
          "group-instance-calendar-link",
          "group-instance-join",
          "group-instance-manage",
          "group-instance-moderate",
          "group-instance-open-create",
          "group-instance-plus-create",
          "group-instance-plus-portal",
          "group-instance-plus-portal-unlocked",
          "group-instance-public-create",
          "group-instance-queue-priority",
          "group-instance-restricted-create",
          "group-invites-manage",
          "group-members-manage",
          "group-members-remove",
          "group-members-viewall",
          "group-roles-assign",
          "group-roles-manage"
        ]
      }
    },
    "isSelfAssignable": {
      "description": "Allow members to self-assign.",
      "type": "boolean"
    },
    "order": {
      "description": "Order for update_role.",
      "type": "integer",
      "minimum": -9007199254740991,
      "maximum": 9007199254740991
    }
  },
  "required": [
    "action"
  ],
  "additionalProperties": false
}
```

Output schema:

```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "type": "object",
  "properties": {
    "action": {
      "type": "string"
    },
    "groupId": {
      "type": "string"
    },
    "userId": {
      "type": "string"
    },
    "groupRoleId": {
      "type": "string"
    },
    "roleIds": {
      "type": "array",
      "items": {
        "type": "string"
      }
    },
    "role": {
      "anyOf": [
        {
          "type": "object",
          "properties": {
            "roleId": {
              "type": "string"
            },
            "name": {
              "type": "string"
            },
            "description": {
              "type": "string"
            },
            "order": {
              "type": "integer",
              "minimum": -9007199254740991,
              "maximum": 9007199254740991
            },
            "permissions": {
              "type": "array",
              "items": {
                "type": "string",
                "enum": [
                  "*",
                  "group-announcement-manage",
                  "group-audit-view",
                  "group-bans-manage",
                  "group-calendar-manage",
                  "group-data-manage",
                  "group-default-role-manage",
                  "group-galleries-manage",
                  "group-instance-age-gated-create",
                  "group-instance-announcement-create",
                  "group-instance-bypass-avatar-performance",
                  "group-instance-calendar-link",
                  "group-instance-join",
                  "group-instance-manage",
                  "group-instance-moderate",
                  "group-instance-open-create",
                  "group-instance-plus-create",
                  "group-instance-plus-portal",
                  "group-instance-plus-portal-unlocked",
                  "group-instance-public-create",
                  "group-instance-queue-priority",
                  "group-instance-restricted-create",
                  "group-invites-manage",
                  "group-members-manage",
                  "group-members-remove",
                  "group-members-viewall",
                  "group-roles-assign",
                  "group-roles-manage"
                ]
              }
            },
            "isManagementRole": {
              "type": "boolean"
            },
            "isSelfAssignable": {
              "type": "boolean"
            }
          },
          "required": [
            "roleId"
          ],
          "additionalProperties": false
        },
        {
          "type": "null"
        }
      ]
    },
    "roles": {
      "type": "array",
      "items": {
        "type": "object",
        "properties": {
          "roleId": {
            "type": "string"
          },
          "name": {
            "type": "string"
          },
          "description": {
            "type": "string"
          },
          "order": {
            "type": "integer",
            "minimum": -9007199254740991,
            "maximum": 9007199254740991
          },
          "permissions": {
            "type": "array",
            "items": {
              "type": "string",
              "enum": [
                "*",
                "group-announcement-manage",
                "group-audit-view",
                "group-bans-manage",
                "group-calendar-manage",
                "group-data-manage",
                "group-default-role-manage",
                "group-galleries-manage",
                "group-instance-age-gated-create",
                "group-instance-announcement-create",
                "group-instance-bypass-avatar-performance",
                "group-instance-calendar-link",
                "group-instance-join",
                "group-instance-manage",
                "group-instance-moderate",
                "group-instance-open-create",
                "group-instance-plus-create",
                "group-instance-plus-portal",
                "group-instance-plus-portal-unlocked",
                "group-instance-public-create",
                "group-instance-queue-priority",
                "group-instance-restricted-create",
                "group-invites-manage",
                "group-members-manage",
                "group-members-remove",
                "group-members-viewall",
                "group-roles-assign",
                "group-roles-manage"
              ]
            }
          },
          "isManagementRole": {
            "type": "boolean"
          },
          "isSelfAssignable": {
            "type": "boolean"
          }
        },
        "required": [
          "roleId"
        ],
        "additionalProperties": false
      }
    }
  },
  "required": [
    "action",
    "groupId"
  ],
  "additionalProperties": false
}
```

### vrchat_groups_search
Search groups by name or shortCode. (read-only)

Input schema:

```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "type": "object",
  "properties": {
    "query": {
      "type": "string"
    },
    "pageSize": {
      "type": "integer",
      "minimum": 1,
      "maximum": 100
    },
    "maxPages": {
      "type": "integer",
      "minimum": 1,
      "maximum": 100
    },
    "maxItems": {
      "type": "integer",
      "minimum": 1,
      "maximum": 9007199254740991
    }
  },
  "required": [
    "query"
  ],
  "additionalProperties": false
}
```

Output schema:

```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "type": "object",
  "properties": {
    "query": {
      "type": "string"
    },
    "pageSize": {
      "type": "integer",
      "minimum": 1,
      "maximum": 9007199254740991
    },
    "maxPages": {
      "type": "integer",
      "minimum": 1,
      "maximum": 9007199254740991
    },
    "totalGroups": {
      "type": "integer",
      "minimum": 0,
      "maximum": 9007199254740991
    },
    "truncated": {
      "type": "boolean"
    },
    "stale": {
      "type": "boolean"
    },
    "page": {
      "type": "object",
      "properties": {
        "pages": {
          "type": "integer",
          "minimum": 0,
          "maximum": 9007199254740991
        },
        "items": {
          "type": "integer",
          "minimum": 0,
          "maximum": 9007199254740991
        },
        "pageSize": {
          "type": "integer",
          "minimum": 1,
          "maximum": 9007199254740991
        },
        "offsetStart": {
          "type": "integer",
          "minimum": 0,
          "maximum": 9007199254740991
        },
        "truncated": {
          "type": "boolean"
        }
      },
      "required": [
        "pages",
        "items",
        "pageSize",
        "offsetStart",
        "truncated"
      ],
      "additionalProperties": false
    },
    "groups": {
      "type": "array",
      "items": {
        "type": "object",
        "properties": {
          "groupId": {
            "type": "string"
          },
          "name": {
            "type": "string"
          },
          "shortCode": {
            "type": "string"
          },
          "memberCount": {
            "type": "integer",
            "minimum": -9007199254740991,
            "maximum": 9007199254740991
          }
        },
        "required": [
          "groupId"
        ],
        "additionalProperties": false
      }
    }
  },
  "required": [
    "query",
    "pageSize",
    "maxPages",
    "totalGroups",
    "truncated",
    "stale",
    "groups"
  ],
  "additionalProperties": false
}
```

### vrchat_instance_announce
Preview a group instance notice. Set send=true while there to post. (write)

Input schema:

```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "type": "object",
  "properties": {
    "groupId": {
      "type": "string",
      "minLength": 1,
      "description": "Owning group."
    },
    "worldId": {
      "type": "string",
      "minLength": 1,
      "description": "Instance world."
    },
    "instanceId": {
      "type": "string",
      "minLength": 1,
      "description": "ID without the world prefix."
    },
    "title": {
      "type": "string",
      "minLength": 1
    },
    "message": {
      "type": "string",
      "minLength": 1
    },
    "imageId": {
      "type": "string",
      "minLength": 1
    },
    "imageVersion": {
      "type": "integer",
      "minimum": 0,
      "maximum": 9007199254740991
    },
    "send": {
      "description": "True sends to everyone here.",
      "type": "boolean"
    }
  },
  "required": [
    "groupId",
    "worldId",
    "instanceId",
    "title",
    "message"
  ],
  "additionalProperties": false
}
```

Output schema:

```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "type": "object",
  "properties": {
    "status": {
      "type": "string",
      "enum": [
        "preview",
        "sent"
      ]
    },
    "groupId": {
      "type": "string"
    },
    "location": {
      "type": "string"
    },
    "instanceName": {
      "type": "string"
    },
    "title": {
      "type": "string",
      "minLength": 1
    },
    "message": {
      "type": "string",
      "minLength": 1
    },
    "imageId": {
      "type": "string",
      "minLength": 1
    },
    "imageVersion": {
      "type": "integer",
      "minimum": 0,
      "maximum": 9007199254740991
    }
  },
  "required": [
    "status",
    "groupId",
    "location",
    "instanceName",
    "title",
    "message"
  ],
  "additionalProperties": false
}
```

### vrchat_instance_create
Create an instance. Use vrchat_instance_options for category and vibe IDs. (write)

Input schema:

```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "type": "object",
  "properties": {
    "worldId": {
      "type": "string"
    },
    "type": {
      "type": "string",
      "enum": [
        "friends",
        "group",
        "hidden",
        "private",
        "public"
      ]
    },
    "region": {
      "type": "string",
      "enum": [
        "eu",
        "jp",
        "us",
        "use"
      ]
    },
    "groupId": {
      "type": "string"
    },
    "ownerId": {
      "type": [
        "string",
        "null"
      ]
    },
    "groupAccessType": {
      "type": "string",
      "enum": [
        "members",
        "plus",
        "public"
      ]
    },
    "roleIds": {
      "type": "array",
      "items": {
        "type": "string"
      }
    },
    "displayName": {
      "type": "string"
    },
    "description": {
      "type": "string"
    },
    "categoryId": {
      "type": "string",
      "minLength": 1,
      "description": "ID from vrchat_instance_options."
    },
    "vibeIds": {
      "description": "Up to three IDs from vrchat_instance_options.",
      "maxItems": 3,
      "type": "array",
      "items": {
        "type": "string",
        "minLength": 1
      }
    },
    "languages": {
      "description": "BCP-47 tags such as pt-BR.",
      "type": "array",
      "items": {
        "type": "string",
        "minLength": 1
      }
    },
    "minimumAvatarPerformance": {
      "type": "string",
      "enum": [
        "Good",
        "Medium",
        "None",
        "Poor"
      ]
    },
    "inviteOnly": {
      "type": "boolean"
    },
    "canRequestInvite": {
      "type": "boolean"
    },
    "queueEnabled": {
      "type": "boolean"
    },
    "ageGate": {
      "type": "boolean"
    },
    "calendarEntryId": {
      "type": "string"
    },
    "instancePersistenceEnabled": {
      "type": [
        "boolean",
        "null"
      ]
    },
    "playerPersistenceEnabled": {
      "type": [
        "boolean",
        "null"
      ]
    },
    "closedAt": {
      "type": "string",
      "format": "date-time",
      "pattern": "^(?:(?:\\d\\d[2468][048]|\\d\\d[13579][26]|\\d\\d0[48]|[02468][048]00|[13579][26]00)-02-29|\\d{4}-(?:(?:0[13578]|1[02])-(?:0[1-9]|[12]\\d|3[01])|(?:0[469]|11)-(?:0[1-9]|[12]\\d|30)|(?:02)-(?:0[1-9]|1\\d|2[0-8])))T(?:(?:[01]\\d|2[0-3]):[0-5]\\d:[0-5]\\d(?:\\.\\d+)?(?:Z|([+-](?:[01]\\d|2[0-3]):[0-5]\\d)))$"
    },
    "hardClose": {
      "type": "boolean"
    },
    "contentSettings": {
      "type": "object",
      "properties": {
        "drones": {
          "default": true,
          "type": "boolean"
        },
        "emoji": {
          "default": true,
          "type": "boolean"
        },
        "pedestals": {
          "default": true,
          "type": "boolean"
        },
        "prints": {
          "default": true,
          "type": "boolean"
        },
        "props": {
          "default": true,
          "type": "boolean"
        },
        "stickers": {
          "default": true,
          "type": "boolean"
        }
      },
      "additionalProperties": {}
    }
  },
  "required": [
    "worldId",
    "type",
    "region"
  ],
  "additionalProperties": false
}
```

Output schema:

```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "type": "object",
  "properties": {
    "status": {
      "type": "string",
      "enum": [
        "created",
        "accepted"
      ]
    },
    "instance": {
      "anyOf": [
        {
          "type": "object",
          "properties": {
            "id": {
              "type": "string"
            },
            "instanceId": {
              "type": "string"
            },
            "location": {
              "type": "string"
            },
            "worldId": {
              "type": "string"
            },
            "userCount": {
              "type": "integer",
              "minimum": 0,
              "maximum": 9007199254740991
            },
            "n_users": {
              "type": "integer",
              "minimum": 0,
              "maximum": 9007199254740991
            },
            "capacity": {
              "type": "integer",
              "minimum": 0,
              "maximum": 9007199254740991
            },
            "recommendedCapacity": {
              "type": "integer",
              "minimum": 0,
              "maximum": 9007199254740991
            },
            "full": {
              "type": "boolean"
            },
            "hasCapacityForYou": {
              "type": "boolean"
            },
            "queueEnabled": {
              "type": "boolean"
            },
            "queueSize": {
              "type": "integer",
              "minimum": 0,
              "maximum": 9007199254740991
            },
            "calendarEntryId": {
              "type": [
                "string",
                "null"
              ]
            },
            "type": {
              "type": "string",
              "enum": [
                "friends",
                "group",
                "hidden",
                "private",
                "public"
              ]
            },
            "groupAccessType": {
              "type": "string"
            },
            "region": {
              "type": "string",
              "enum": [
                "eu",
                "jp",
                "unknown",
                "us",
                "use",
                "usw",
                "usx"
              ]
            },
            "photonRegion": {
              "type": "string",
              "enum": [
                "eu",
                "jp",
                "unknown",
                "us",
                "use",
                "usw",
                "usx"
              ]
            },
            "canRequestInvite": {
              "type": "boolean"
            },
            "tags": {
              "type": "array",
              "items": {
                "type": "string"
              }
            },
            "displayName": {
              "type": [
                "string",
                "null"
              ]
            },
            "shortName": {
              "anyOf": [
                {
                  "type": "string",
                  "minLength": 1
                },
                {
                  "type": "null"
                }
              ]
            },
            "name": {
              "type": "string",
              "minLength": 1
            },
            "description": {
              "type": [
                "string",
                "null"
              ]
            },
            "categoryId": {
              "type": [
                "string",
                "null"
              ]
            },
            "vibeIds": {
              "type": "array",
              "items": {
                "type": "string"
              }
            },
            "creationLanguages": {
              "type": "array",
              "items": {
                "type": "string"
              }
            },
            "minimumAvatarPerformance": {
              "type": [
                "string",
                "null"
              ]
            }
          },
          "additionalProperties": false
        },
        {
          "type": "null"
        }
      ]
    },
    "warning": {
      "type": "string"
    }
  },
  "required": [
    "status",
    "instance"
  ],
  "additionalProperties": false
}
```

### vrchat_instance_link_event
Link an allowlisted group instance to its event without notifying. (write)

Input schema:

```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "type": "object",
  "properties": {
    "groupId": {
      "type": "string",
      "minLength": 1,
      "description": "Owning group."
    },
    "worldId": {
      "type": "string",
      "minLength": 1,
      "description": "Instance world."
    },
    "instanceId": {
      "type": "string",
      "minLength": 1,
      "description": "ID without the world prefix."
    },
    "calendarId": {
      "type": "string",
      "description": "Group event."
    }
  },
  "required": [
    "groupId",
    "worldId",
    "instanceId",
    "calendarId"
  ],
  "additionalProperties": false
}
```

Output schema:

```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "type": "object",
  "properties": {
    "status": {
      "type": "string",
      "enum": [
        "linked",
        "already_linked",
        "accepted"
      ]
    },
    "groupId": {
      "type": "string"
    },
    "calendarId": {
      "type": "string"
    },
    "eventTitle": {
      "type": "string"
    },
    "location": {
      "type": "string"
    },
    "instanceName": {
      "type": "string"
    },
    "warning": {
      "type": "string"
    }
  },
  "required": [
    "status",
    "groupId",
    "calendarId",
    "eventTitle",
    "location",
    "instanceName"
  ],
  "additionalProperties": false
}
```

### vrchat_instance_options
List category and vibe IDs for instances. (read-only)

Input schema:

```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "type": "object",
  "properties": {},
  "additionalProperties": false
}
```

Output schema:

```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "type": "object",
  "properties": {
    "categories": {
      "type": "array",
      "items": {
        "type": "object",
        "properties": {
          "id": {
            "type": "string"
          },
          "name": {
            "type": "string"
          }
        },
        "required": [
          "id",
          "name"
        ],
        "additionalProperties": false
      }
    },
    "vibes": {
      "type": "array",
      "items": {
        "type": "object",
        "properties": {
          "id": {
            "type": "string"
          },
          "title": {
            "type": "string"
          }
        },
        "required": [
          "id",
          "title"
        ],
        "additionalProperties": false
      }
    }
  },
  "required": [
    "categories",
    "vibes"
  ],
  "additionalProperties": false
}
```

### vrchat_instances_discover
Find discoverable instances. Order can change. (read-only)

Input schema:

```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "type": "object",
  "properties": {
    "limit": {
      "description": "Max results for this request.",
      "type": "integer",
      "minimum": 1,
      "maximum": 50
    },
    "region": {
      "type": "string",
      "enum": [
        "eu",
        "jp",
        "us",
        "use"
      ]
    },
    "platform": {
      "type": "string",
      "enum": [
        "android",
        "ios",
        "standalonewindows",
        "web"
      ]
    },
    "mode": {
      "description": "How VRChat ranks instances.",
      "type": "string",
      "enum": [
        "active",
        "match",
        "population",
        "random"
      ]
    },
    "worldIds": {
      "description": "Match any listed world.",
      "minItems": 1,
      "type": "array",
      "items": {
        "type": "string",
        "minLength": 1
      }
    },
    "groupIds": {
      "description": "Match any listed group.",
      "minItems": 1,
      "type": "array",
      "items": {
        "type": "string",
        "minLength": 1
      }
    },
    "groupHosted": {
      "description": "Only group hosts if true.",
      "type": "boolean"
    },
    "categoryId": {
      "type": "string",
      "minLength": 1,
      "description": "ID from vrchat_instance_options."
    },
    "vibeIds": {
      "description": "Vibe IDs from vrchat_instance_options.",
      "minItems": 1,
      "type": "array",
      "items": {
        "type": "string",
        "minLength": 1
      }
    },
    "minOccupants": {
      "type": "integer",
      "minimum": 0,
      "maximum": 9007199254740991
    },
    "maxOccupants": {
      "type": "integer",
      "minimum": 0,
      "maximum": 9007199254740991
    },
    "minSpotsLeft": {
      "description": "Open spots (access may vary).",
      "type": "integer",
      "minimum": 0,
      "maximum": 9007199254740991
    },
    "capacityLimit": {
      "description": "Capacity used for open spots.",
      "type": "string",
      "enum": [
        "hard",
        "recommended"
      ]
    },
    "anyWorldTag": {
      "description": "Match any tag (restricted).",
      "minItems": 1,
      "type": "array",
      "items": {
        "type": "string",
        "minLength": 1
      }
    },
    "notWorldTag": {
      "description": "Exclude tags (restricted).",
      "minItems": 1,
      "type": "array",
      "items": {
        "type": "string",
        "minLength": 1
      }
    },
    "worldPool": {
      "description": "Restrict to trending worlds.",
      "type": "string",
      "const": "trending"
    }
  },
  "additionalProperties": false
}
```

Output schema:

```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "type": "object",
  "properties": {
    "instances": {
      "type": "array",
      "items": {
        "type": "object",
        "properties": {
          "worldId": {
            "type": "string"
          },
          "worldName": {
            "type": "string"
          },
          "instanceId": {
            "type": "string"
          },
          "launchUrl": {
            "type": "string"
          },
          "location": {
            "type": "string"
          },
          "displayName": {
            "type": [
              "string",
              "null"
            ]
          },
          "type": {
            "type": "string",
            "enum": [
              "friends",
              "group",
              "hidden",
              "private",
              "public"
            ]
          },
          "groupAccessType": {
            "type": "string"
          },
          "ownerId": {
            "type": [
              "string",
              "null"
            ]
          },
          "ownerName": {
            "type": [
              "string",
              "null"
            ]
          },
          "region": {
            "type": "string",
            "enum": [
              "eu",
              "jp",
              "unknown",
              "us",
              "use",
              "usw",
              "usx"
            ]
          },
          "userCount": {
            "type": "integer",
            "minimum": 0,
            "maximum": 9007199254740991
          },
          "capacity": {
            "type": "integer",
            "minimum": 0,
            "maximum": 9007199254740991
          },
          "full": {
            "type": "boolean"
          },
          "hasCapacityForYou": {
            "type": "boolean"
          },
          "queueSize": {
            "type": "integer",
            "minimum": 0,
            "maximum": 9007199254740991
          },
          "categoryId": {
            "type": [
              "string",
              "null"
            ]
          },
          "vibeIds": {
            "type": "array",
            "items": {
              "type": "string"
            }
          },
          "dominantLanguage": {
            "type": [
              "string",
              "null"
            ]
          },
          "minimumAvatarPerformance": {
            "type": [
              "string",
              "null"
            ]
          },
          "calendarEntryId": {
            "type": [
              "string",
              "null"
            ]
          }
        },
        "required": [
          "worldId",
          "instanceId"
        ],
        "additionalProperties": false
      }
    }
  },
  "required": [
    "instances"
  ],
  "additionalProperties": false
}
```

### vrchat_invite
Invite yourself or others by ID or exact display name. Use here=true, a full location, or worldId with instanceId. (write)

Input schema:

```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "type": "object",
  "properties": {
    "user": {
      "type": "string",
      "minLength": 1
    },
    "users": {
      "minItems": 1,
      "maxItems": 50,
      "type": "array",
      "items": {
        "type": "string",
        "minLength": 1
      }
    },
    "dryRun": {
      "type": "boolean"
    },
    "continueOnError": {
      "type": "boolean"
    },
    "retry": {
      "type": "object",
      "properties": {
        "maxAttempts": {
          "type": "integer",
          "minimum": 1,
          "maximum": 8
        },
        "baseDelayMs": {
          "type": "integer",
          "minimum": 0,
          "maximum": 60000
        },
        "maxDelayMs": {
          "type": "integer",
          "minimum": 0,
          "maximum": 120000
        }
      },
      "additionalProperties": false
    },
    "here": {
      "type": "boolean"
    },
    "location": {
      "type": "string",
      "minLength": 1
    },
    "worldId": {
      "type": "string"
    },
    "instanceId": {
      "type": "string"
    },
    "self": {
      "type": "boolean"
    },
    "message": {
      "type": "string",
      "minLength": 1
    },
    "overwriteMessageSlot": {
      "type": "integer",
      "minimum": 0,
      "maximum": 11
    }
  },
  "additionalProperties": false
}
```

Output schema:

```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "type": "object",
  "properties": {
    "status": {
      "type": "string",
      "enum": [
        "completed",
        "dry_run"
      ]
    },
    "dryRun": {
      "type": "boolean"
    },
    "continueOnError": {
      "type": "boolean"
    },
    "totalTargets": {
      "type": "integer",
      "minimum": 0,
      "maximum": 9007199254740991
    },
    "sent": {
      "type": "integer",
      "minimum": 0,
      "maximum": 9007199254740991
    },
    "failed": {
      "type": "integer",
      "minimum": 0,
      "maximum": 9007199254740991
    },
    "skipped": {
      "type": "integer",
      "minimum": 0,
      "maximum": 9007199254740991
    },
    "stoppedAfterFailure": {
      "type": "boolean"
    },
    "results": {
      "type": "array",
      "items": {
        "type": "object",
        "properties": {
          "target": {
            "type": "string"
          },
          "userId": {
            "type": "string"
          },
          "displayName": {
            "type": "string"
          },
          "status": {
            "type": "string",
            "enum": [
              "sent",
              "failed",
              "skipped",
              "would_send"
            ]
          },
          "attempts": {
            "type": "integer",
            "minimum": 0,
            "maximum": 9007199254740991
          },
          "notification": {
            "type": "object",
            "propertyNames": {
              "type": "string"
            },
            "additionalProperties": {}
          },
          "data": {},
          "error": {
            "type": "string"
          }
        },
        "required": [
          "target",
          "status"
        ],
        "additionalProperties": false
      }
    },
    "destination": {
      "type": "object",
      "properties": {
        "kind": {
          "type": "string",
          "enum": [
            "here",
            "location",
            "world_instance",
            "instance"
          ]
        },
        "location": {
          "type": "string"
        },
        "worldId": {
          "type": "string"
        },
        "instanceId": {
          "type": "string"
        }
      },
      "required": [
        "kind"
      ],
      "additionalProperties": false
    },
    "message": {
      "type": "object",
      "properties": {
        "requested": {
          "type": "string"
        },
        "slot": {
          "type": "integer",
          "minimum": 0,
          "maximum": 11
        },
        "matchedExisting": {
          "type": "boolean"
        },
        "overwrittenSlot": {
          "type": "integer",
          "minimum": 0,
          "maximum": 11
        },
        "wouldOverwriteSlot": {
          "type": "integer",
          "minimum": 0,
          "maximum": 11
        }
      },
      "additionalProperties": false
    }
  },
  "required": [
    "status",
    "dryRun",
    "continueOnError",
    "totalTargets",
    "sent",
    "failed",
    "skipped",
    "results",
    "destination"
  ],
  "additionalProperties": false
}
```

### vrchat_invite_self
Invite yourself to an instance (low-risk write). (write)

Input schema:

```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "type": "object",
  "properties": {
    "worldId": {
      "type": "string"
    },
    "instanceId": {
      "type": "string"
    },
    "location": {
      "type": "string"
    }
  },
  "additionalProperties": false
}
```

Output schema:

```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "type": "object",
  "properties": {
    "status": {
      "type": "string",
      "const": "sent"
    },
    "notification": {
      "type": "object",
      "propertyNames": {
        "type": "string"
      },
      "additionalProperties": {}
    }
  },
  "required": [
    "status"
  ],
  "additionalProperties": false
}
```

### vrchat_invite_user
Invite a user to an instance. (write)

Input schema:

```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "type": "object",
  "properties": {
    "userId": {
      "type": "string"
    },
    "worldId": {
      "description": "Pair with instanceId.",
      "type": "string"
    },
    "instanceId": {
      "description": "Pair with worldId or supply the full location.",
      "type": "string"
    },
    "location": {
      "description": "Full worldId:instanceId.",
      "type": "string"
    },
    "messageSlot": {
      "type": "integer",
      "minimum": 0,
      "maximum": 11
    }
  },
  "required": [
    "userId"
  ],
  "additionalProperties": false
}
```

Output schema:

```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "type": "object",
  "properties": {
    "status": {
      "type": "string",
      "const": "sent"
    },
    "notification": {
      "type": "object",
      "propertyNames": {
        "type": "string"
      },
      "additionalProperties": {}
    }
  },
  "required": [
    "status"
  ],
  "additionalProperties": false
}
```

### vrchat_invite_user_to_me
Invite a userId to your current instance. Resolve names with vrchat_friends_search. (write)

Input schema:

```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "type": "object",
  "properties": {
    "userId": {
      "type": "string"
    },
    "messageSlot": {
      "type": "integer",
      "minimum": 0,
      "maximum": 11
    }
  },
  "required": [
    "userId"
  ],
  "additionalProperties": false
}
```

Output schema:

```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "type": "object",
  "properties": {
    "status": {
      "type": "string",
      "const": "sent"
    },
    "userId": {
      "type": "string"
    },
    "worldId": {
      "type": "string"
    },
    "instanceId": {
      "type": "string"
    },
    "location": {
      "type": "string"
    },
    "notification": {
      "type": "object",
      "propertyNames": {
        "type": "string"
      },
      "additionalProperties": {}
    }
  },
  "required": [
    "status",
    "userId",
    "worldId",
    "instanceId",
    "location"
  ],
  "additionalProperties": false
}
```

### vrchat_me
Read your presence or profile. Use fields to override the view. (read-only)

Input schema:

```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "type": "object",
  "properties": {
    "fields": {
      "type": "array",
      "items": {
        "type": "string"
      }
    },
    "compact": {
      "type": "boolean"
    },
    "maxArrayLength": {
      "type": "integer",
      "exclusiveMinimum": 0,
      "maximum": 9007199254740991
    },
    "view": {
      "type": "string",
      "enum": [
        "summary",
        "presence",
        "profile"
      ]
    },
    "includeGroups": {
      "type": "boolean"
    },
    "groupPageSize": {
      "type": "integer",
      "minimum": 1,
      "maximum": 100
    },
    "groupMaxPages": {
      "type": "integer",
      "minimum": 1,
      "maximum": 50
    },
    "groupOffset": {
      "type": "integer",
      "minimum": 0,
      "maximum": 9007199254740991
    }
  },
  "additionalProperties": false
}
```

Output schema:

```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "type": "object",
  "properties": {
    "userId": {
      "type": "string"
    },
    "user": {
      "type": "object",
      "propertyNames": {
        "type": "string"
      },
      "additionalProperties": {}
    },
    "groups": {
      "type": "object",
      "properties": {
        "userId": {
          "type": "string"
        },
        "pageSize": {
          "type": "integer",
          "minimum": 1,
          "maximum": 9007199254740991
        },
        "maxPages": {
          "type": "integer",
          "minimum": 1,
          "maximum": 9007199254740991
        },
        "totalGroups": {
          "type": "integer",
          "minimum": 0,
          "maximum": 9007199254740991
        },
        "truncated": {
          "type": "boolean"
        },
        "stale": {
          "type": "boolean"
        },
        "page": {
          "type": "object",
          "properties": {
            "pages": {
              "type": "integer",
              "minimum": 0,
              "maximum": 9007199254740991
            },
            "items": {
              "type": "integer",
              "minimum": 0,
              "maximum": 9007199254740991
            },
            "pageSize": {
              "type": "integer",
              "minimum": 1,
              "maximum": 9007199254740991
            },
            "offsetStart": {
              "type": "integer",
              "minimum": 0,
              "maximum": 9007199254740991
            },
            "truncated": {
              "type": "boolean"
            }
          },
          "required": [
            "pages",
            "items",
            "pageSize",
            "offsetStart",
            "truncated"
          ],
          "additionalProperties": false
        },
        "groups": {
          "type": "array",
          "items": {
            "type": "object",
            "properties": {
              "groupId": {
                "type": "string"
              },
              "name": {
                "type": "string"
              },
              "shortCode": {
                "type": "string"
              },
              "memberCount": {
                "type": "integer",
                "minimum": -9007199254740991,
                "maximum": 9007199254740991
              }
            },
            "required": [
              "groupId"
            ],
            "additionalProperties": false
          }
        }
      },
      "required": [
        "userId",
        "pageSize",
        "maxPages",
        "totalGroups",
        "truncated",
        "stale",
        "page",
        "groups"
      ],
      "additionalProperties": false
    },
    "vrcxMemo": {
      "type": "object",
      "properties": {
        "editedAt": {
          "type": [
            "string",
            "null"
          ]
        },
        "memo": {
          "type": [
            "string",
            "null"
          ]
        }
      },
      "required": [
        "editedAt",
        "memo"
      ],
      "additionalProperties": false
    }
  },
  "required": [
    "userId",
    "user"
  ],
  "additionalProperties": false
}
```

### vrchat_notifications_recent
List friend requests, invites and messages. (read-only)

Input schema:

```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "type": "object",
  "properties": {
    "type": {
      "description": "Filter the result by exact type.",
      "type": "string"
    },
    "unreadOnly": {
      "description": "Keep only unseen notices.",
      "type": "boolean"
    },
    "pageSize": {
      "description": "Notices per page, default 50.",
      "type": "integer",
      "minimum": 1,
      "maximum": 100
    },
    "maxPages": {
      "description": "Page cap (default 5).",
      "type": "integer",
      "minimum": 1,
      "maximum": 50
    },
    "maxItems": {
      "description": "Cap before filtering.",
      "type": "integer",
      "minimum": 1,
      "maximum": 9007199254740991
    },
    "after": {
      "description": "VRChat time filter. Friend requests may ignore it.",
      "type": "string"
    }
  },
  "additionalProperties": false
}
```

Output schema:

```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "type": "object",
  "properties": {
    "pageSize": {
      "type": "integer",
      "minimum": 1,
      "maximum": 9007199254740991
    },
    "maxPages": {
      "type": "integer",
      "minimum": 1,
      "maximum": 9007199254740991
    },
    "totalNotifications": {
      "type": "integer",
      "minimum": 0,
      "maximum": 9007199254740991
    },
    "truncated": {
      "type": "boolean"
    },
    "stale": {
      "type": "boolean"
    },
    "page": {
      "type": "object",
      "properties": {
        "pages": {
          "type": "integer",
          "minimum": 0,
          "maximum": 9007199254740991
        },
        "items": {
          "type": "integer",
          "minimum": 0,
          "maximum": 9007199254740991
        },
        "pageSize": {
          "type": "integer",
          "minimum": 1,
          "maximum": 9007199254740991
        },
        "offsetStart": {
          "type": "integer",
          "minimum": 0,
          "maximum": 9007199254740991
        },
        "truncated": {
          "type": "boolean"
        }
      },
      "required": [
        "pages",
        "items",
        "pageSize",
        "offsetStart",
        "truncated"
      ],
      "additionalProperties": false
    },
    "notifications": {
      "type": "array",
      "items": {
        "type": "object",
        "properties": {
          "id": {
            "type": "string"
          },
          "type": {
            "type": "string"
          },
          "message": {
            "type": "string"
          },
          "createdAt": {
            "type": "string"
          },
          "senderUserId": {
            "type": "string"
          },
          "seen": {
            "type": "boolean"
          },
          "details": {
            "$ref": "#/$defs/__schema0"
          }
        },
        "required": [
          "id"
        ],
        "additionalProperties": false
      }
    }
  },
  "required": [
    "pageSize",
    "maxPages",
    "totalNotifications",
    "truncated",
    "stale",
    "notifications"
  ],
  "additionalProperties": false,
  "$defs": {
    "__schema0": {
      "anyOf": [
        {
          "type": "string"
        },
        {
          "type": "number"
        },
        {
          "type": "boolean"
        },
        {
          "type": "null"
        },
        {
          "type": "array",
          "items": {
            "$ref": "#/$defs/__schema0"
          }
        },
        {
          "type": "object",
          "propertyNames": {
            "type": "string"
          },
          "additionalProperties": {
            "$ref": "#/$defs/__schema0"
          }
        }
      ]
    }
  }
}
```

### vrchat_notifications_v2
Filter one page of group, event and other V2 notices. (read-only)

Input schema:

```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "type": "object",
  "properties": {
    "type": {
      "description": "Filter the result by exact type.",
      "type": "string"
    },
    "unreadOnly": {
      "description": "Keep only unseen notices.",
      "type": "boolean"
    },
    "limit": {
      "description": "Page size before filtering (default 50).",
      "type": "integer",
      "minimum": 1,
      "maximum": 100
    }
  },
  "additionalProperties": false
}
```

Output schema:

```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "type": "object",
  "properties": {
    "limit": {
      "type": "integer",
      "minimum": 1,
      "maximum": 100
    },
    "scanned": {
      "type": "integer",
      "minimum": 0,
      "maximum": 9007199254740991,
      "description": "Count before filtering."
    },
    "limitReached": {
      "type": "boolean",
      "description": "Older notices may exist."
    },
    "totalNotifications": {
      "type": "integer",
      "minimum": 0,
      "maximum": 9007199254740991,
      "description": "Matches on this page."
    },
    "stale": {
      "type": "boolean"
    },
    "notifications": {
      "type": "array",
      "items": {
        "type": "object",
        "properties": {
          "id": {
            "type": "string",
            "minLength": 1,
            "description": "V2 notice ID."
          },
          "type": {
            "type": "string",
            "minLength": 1
          },
          "title": {
            "type": "string"
          },
          "message": {
            "type": "string"
          },
          "createdAt": {
            "type": "string"
          },
          "seen": {
            "type": "boolean"
          },
          "senderUserId": {
            "type": "string"
          },
          "senderUsername": {
            "type": "string"
          },
          "groupId": {
            "type": "string"
          },
          "groupName": {
            "type": "string"
          },
          "calendarId": {
            "type": "string"
          },
          "eventTitle": {
            "type": "string"
          },
          "announcementTitle": {
            "type": "string"
          }
        },
        "required": [
          "id",
          "type"
        ],
        "additionalProperties": false
      }
    }
  },
  "required": [
    "limit",
    "scanned",
    "limitReached",
    "totalNotifications",
    "stale",
    "notifications"
  ],
  "additionalProperties": false
}
```

### vrchat_profile_update
Update your bio, links and icon or change pronouns, booping and content filters. Combining these sends two requests. (write)

Input schema:

```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "type": "object",
  "properties": {
    "bio": {
      "type": "string"
    },
    "bioLinks": {
      "type": "array",
      "items": {
        "type": "string"
      }
    },
    "userIcon": {
      "type": "string"
    },
    "pronouns": {
      "type": "string",
      "minLength": 0,
      "maxLength": 32
    },
    "isBoopingEnabled": {
      "type": "boolean"
    },
    "contentFilters": {
      "type": "array",
      "items": {
        "type": "string",
        "enum": [
          "content_adult",
          "content_gore",
          "content_horror",
          "content_sex",
          "content_violence"
        ]
      }
    }
  },
  "additionalProperties": false
}
```

Output schema:

```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "type": "object",
  "properties": {
    "userId": {
      "type": "string"
    },
    "user": {
      "type": "object",
      "propertyNames": {
        "type": "string"
      },
      "additionalProperties": {}
    }
  },
  "required": [
    "userId",
    "user"
  ],
  "additionalProperties": false
}
```

### vrchat_status_get
Get your current status + description. (read-only)

Input schema:

```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "default": {},
  "type": "object",
  "properties": {},
  "additionalProperties": false
}
```

Output schema:

```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "type": "object",
  "properties": {
    "userId": {
      "type": "string"
    },
    "status": {
      "type": "string",
      "enum": [
        "active",
        "ask me",
        "busy",
        "join me",
        "offline"
      ]
    },
    "statusDescription": {
      "type": "string"
    }
  },
  "additionalProperties": false
}
```

### vrchat_status_page_overview
Check service health, metrics, recent incidents and maintenance. (read-only)

Input schema:

```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "type": "object",
  "properties": {
    "recentHours": {
      "type": "integer",
      "minimum": 1,
      "maximum": 720
    },
    "maxItems": {
      "type": "integer",
      "minimum": 1,
      "maximum": 20
    },
    "includeGraphs": {
      "type": "boolean"
    }
  },
  "additionalProperties": false
}
```

Output schema:

```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "type": "object",
  "properties": {
    "checkedAt": {
      "type": "string"
    },
    "recentHours": {
      "type": "integer",
      "minimum": 1,
      "maximum": 9007199254740991
    },
    "maxItems": {
      "type": "integer",
      "minimum": 1,
      "maximum": 9007199254740991
    },
    "page": {
      "type": "object",
      "properties": {
        "id": {
          "type": "string"
        },
        "name": {
          "type": "string"
        },
        "url": {
          "type": "string"
        },
        "timeZone": {
          "type": "string"
        },
        "updatedAt": {
          "type": "string"
        }
      },
      "additionalProperties": false
    },
    "status": {
      "type": "object",
      "properties": {
        "up": {
          "type": "boolean"
        },
        "indicator": {
          "type": "string"
        },
        "description": {
          "type": "string"
        }
      },
      "required": [
        "up"
      ],
      "additionalProperties": false
    },
    "components": {
      "type": "object",
      "properties": {
        "total": {
          "type": "integer",
          "minimum": 0,
          "maximum": 9007199254740991
        },
        "nonOperational": {
          "type": "integer",
          "minimum": 0,
          "maximum": 9007199254740991
        },
        "nonOperationalItems": {
          "type": "array",
          "items": {
            "type": "object",
            "properties": {
              "id": {
                "type": "string"
              },
              "name": {
                "type": "string"
              },
              "status": {
                "type": "string"
              },
              "description": {
                "type": "string"
              }
            },
            "required": [
              "id",
              "name",
              "status"
            ],
            "additionalProperties": false
          }
        }
      },
      "required": [
        "total",
        "nonOperational",
        "nonOperationalItems"
      ],
      "additionalProperties": false
    },
    "graphs": {
      "type": "array",
      "items": {
        "type": "object",
        "properties": {
          "key": {
            "type": "string"
          },
          "title": {
            "type": "string"
          },
          "unit": {
            "type": "string"
          },
          "current": {
            "type": [
              "number",
              "null"
            ]
          },
          "min": {
            "type": [
              "number",
              "null"
            ]
          },
          "max": {
            "type": [
              "number",
              "null"
            ]
          },
          "samples": {
            "type": "integer",
            "minimum": 0,
            "maximum": 9007199254740991
          },
          "windowStart": {
            "type": "string"
          },
          "windowEnd": {
            "type": "string"
          },
          "overlayCurrent": {
            "type": [
              "number",
              "null"
            ]
          },
          "overlayMin": {
            "type": [
              "number",
              "null"
            ]
          },
          "overlayMax": {
            "type": [
              "number",
              "null"
            ]
          }
        },
        "required": [
          "key",
          "title",
          "unit",
          "current",
          "min",
          "max",
          "samples"
        ],
        "additionalProperties": false
      }
    },
    "incidents": {
      "type": "object",
      "properties": {
        "unresolvedCount": {
          "type": "integer",
          "minimum": 0,
          "maximum": 9007199254740991
        },
        "unresolved": {
          "type": "array",
          "items": {
            "type": "object",
            "properties": {
              "id": {
                "type": "string"
              },
              "name": {
                "type": "string"
              },
              "status": {
                "type": "string"
              },
              "impact": {
                "type": "string"
              },
              "shortlink": {
                "type": "string"
              },
              "startedAt": {
                "type": "string"
              },
              "updatedAt": {
                "type": "string"
              },
              "resolvedAt": {
                "type": "string"
              },
              "latestUpdate": {
                "type": "object",
                "properties": {
                  "id": {
                    "type": "string"
                  },
                  "status": {
                    "type": "string"
                  },
                  "body": {
                    "type": "string"
                  },
                  "displayAt": {
                    "type": "string"
                  }
                },
                "required": [
                  "id"
                ],
                "additionalProperties": false
              }
            },
            "required": [
              "id",
              "name"
            ],
            "additionalProperties": false
          }
        },
        "recentCount": {
          "type": "integer",
          "minimum": 0,
          "maximum": 9007199254740991
        },
        "recent": {
          "type": "array",
          "items": {
            "type": "object",
            "properties": {
              "id": {
                "type": "string"
              },
              "name": {
                "type": "string"
              },
              "status": {
                "type": "string"
              },
              "impact": {
                "type": "string"
              },
              "shortlink": {
                "type": "string"
              },
              "startedAt": {
                "type": "string"
              },
              "updatedAt": {
                "type": "string"
              },
              "resolvedAt": {
                "type": "string"
              },
              "latestUpdate": {
                "type": "object",
                "properties": {
                  "id": {
                    "type": "string"
                  },
                  "status": {
                    "type": "string"
                  },
                  "body": {
                    "type": "string"
                  },
                  "displayAt": {
                    "type": "string"
                  }
                },
                "required": [
                  "id"
                ],
                "additionalProperties": false
              }
            },
            "required": [
              "id",
              "name"
            ],
            "additionalProperties": false
          }
        }
      },
      "required": [
        "unresolvedCount",
        "unresolved",
        "recentCount",
        "recent"
      ],
      "additionalProperties": false
    },
    "maintenances": {
      "type": "object",
      "properties": {
        "activeCount": {
          "type": "integer",
          "minimum": 0,
          "maximum": 9007199254740991
        },
        "active": {
          "type": "array",
          "items": {
            "type": "object",
            "properties": {
              "id": {
                "type": "string"
              },
              "name": {
                "type": "string"
              },
              "status": {
                "type": "string"
              },
              "impact": {
                "type": "string"
              },
              "shortlink": {
                "type": "string"
              },
              "scheduledFor": {
                "type": "string"
              },
              "scheduledUntil": {
                "type": "string"
              },
              "updatedAt": {
                "type": "string"
              },
              "latestUpdate": {
                "type": "object",
                "properties": {
                  "id": {
                    "type": "string"
                  },
                  "status": {
                    "type": "string"
                  },
                  "body": {
                    "type": "string"
                  },
                  "displayAt": {
                    "type": "string"
                  }
                },
                "required": [
                  "id"
                ],
                "additionalProperties": false
              }
            },
            "required": [
              "id",
              "name"
            ],
            "additionalProperties": false
          }
        },
        "upcomingCount": {
          "type": "integer",
          "minimum": 0,
          "maximum": 9007199254740991
        },
        "upcoming": {
          "type": "array",
          "items": {
            "type": "object",
            "properties": {
              "id": {
                "type": "string"
              },
              "name": {
                "type": "string"
              },
              "status": {
                "type": "string"
              },
              "impact": {
                "type": "string"
              },
              "shortlink": {
                "type": "string"
              },
              "scheduledFor": {
                "type": "string"
              },
              "scheduledUntil": {
                "type": "string"
              },
              "updatedAt": {
                "type": "string"
              },
              "latestUpdate": {
                "type": "object",
                "properties": {
                  "id": {
                    "type": "string"
                  },
                  "status": {
                    "type": "string"
                  },
                  "body": {
                    "type": "string"
                  },
                  "displayAt": {
                    "type": "string"
                  }
                },
                "required": [
                  "id"
                ],
                "additionalProperties": false
              }
            },
            "required": [
              "id",
              "name"
            ],
            "additionalProperties": false
          }
        }
      },
      "required": [
        "activeCount",
        "active",
        "upcomingCount",
        "upcoming"
      ],
      "additionalProperties": false
    },
    "notes": {
      "type": "array",
      "items": {
        "type": "string"
      }
    }
  },
  "required": [
    "checkedAt",
    "recentHours",
    "maxItems",
    "page",
    "status",
    "components",
    "graphs",
    "incidents",
    "maintenances",
    "notes"
  ],
  "additionalProperties": false
}
```

### vrchat_status_set
Set status and message. Use a status or matching color. (write)

Input schema:

```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "type": "object",
  "properties": {
    "status": {
      "type": "string",
      "enum": [
        "active",
        "ask me",
        "busy",
        "join me",
        "offline"
      ]
    },
    "color": {
      "type": "string",
      "enum": [
        "blue",
        "green",
        "orange",
        "red"
      ]
    },
    "description": {
      "type": "string"
    },
    "userId": {
      "type": "string"
    }
  },
  "additionalProperties": false
}
```

Output schema:

```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "type": "object",
  "properties": {
    "userId": {
      "type": "string"
    },
    "status": {
      "type": "string",
      "enum": [
        "active",
        "ask me",
        "busy",
        "join me",
        "offline"
      ]
    },
    "statusDescription": {
      "type": "string"
    }
  },
  "required": [
    "userId",
    "status"
  ],
  "additionalProperties": false
}
```

### vrchat_user_groups
List a user's groups (id + name only, cache-backed). (read-only)

Input schema:

```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "type": "object",
  "properties": {
    "userId": {
      "type": "string"
    },
    "username": {
      "type": "string"
    },
    "pageSize": {
      "type": "integer",
      "minimum": 1,
      "maximum": 100
    },
    "maxPages": {
      "type": "integer",
      "minimum": 1,
      "maximum": 50
    },
    "offset": {
      "type": "integer",
      "minimum": 0,
      "maximum": 9007199254740991
    }
  },
  "additionalProperties": false
}
```

Output schema:

```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "type": "object",
  "properties": {
    "userId": {
      "type": "string"
    },
    "pageSize": {
      "type": "integer",
      "minimum": 1,
      "maximum": 9007199254740991
    },
    "maxPages": {
      "type": "integer",
      "minimum": 1,
      "maximum": 9007199254740991
    },
    "totalGroups": {
      "type": "integer",
      "minimum": 0,
      "maximum": 9007199254740991
    },
    "truncated": {
      "type": "boolean"
    },
    "stale": {
      "type": "boolean"
    },
    "page": {
      "type": "object",
      "properties": {
        "pages": {
          "type": "integer",
          "minimum": 0,
          "maximum": 9007199254740991
        },
        "items": {
          "type": "integer",
          "minimum": 0,
          "maximum": 9007199254740991
        },
        "pageSize": {
          "type": "integer",
          "minimum": 1,
          "maximum": 9007199254740991
        },
        "offsetStart": {
          "type": "integer",
          "minimum": 0,
          "maximum": 9007199254740991
        },
        "truncated": {
          "type": "boolean"
        }
      },
      "required": [
        "pages",
        "items",
        "pageSize",
        "offsetStart",
        "truncated"
      ],
      "additionalProperties": false
    },
    "groups": {
      "type": "array",
      "items": {
        "type": "object",
        "properties": {
          "groupId": {
            "type": "string"
          },
          "name": {
            "type": "string"
          },
          "shortCode": {
            "type": "string"
          },
          "memberCount": {
            "type": "integer",
            "minimum": -9007199254740991,
            "maximum": 9007199254740991
          }
        },
        "required": [
          "groupId"
        ],
        "additionalProperties": false
      }
    }
  },
  "required": [
    "userId",
    "pageSize",
    "maxPages",
    "totalGroups",
    "truncated",
    "stale",
    "page",
    "groups"
  ],
  "additionalProperties": false
}
```

### vrchat_user_profile
Get a user profile and optional groups. (read-only)

Input schema:

```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "type": "object",
  "properties": {
    "fields": {
      "type": "array",
      "items": {
        "type": "string"
      }
    },
    "compact": {
      "type": "boolean"
    },
    "maxArrayLength": {
      "type": "integer",
      "exclusiveMinimum": 0,
      "maximum": 9007199254740991
    },
    "userId": {
      "type": "string"
    },
    "username": {
      "type": "string"
    },
    "includeGroups": {
      "type": "boolean"
    },
    "groupPageSize": {
      "type": "integer",
      "minimum": 1,
      "maximum": 100
    },
    "groupMaxPages": {
      "type": "integer",
      "minimum": 1,
      "maximum": 50
    },
    "groupOffset": {
      "type": "integer",
      "minimum": 0,
      "maximum": 9007199254740991
    }
  },
  "additionalProperties": false
}
```

Output schema:

```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "type": "object",
  "properties": {
    "userId": {
      "type": "string"
    },
    "user": {
      "type": "object",
      "propertyNames": {
        "type": "string"
      },
      "additionalProperties": {}
    },
    "groups": {
      "type": "object",
      "properties": {
        "userId": {
          "type": "string"
        },
        "pageSize": {
          "type": "integer",
          "minimum": 1,
          "maximum": 9007199254740991
        },
        "maxPages": {
          "type": "integer",
          "minimum": 1,
          "maximum": 9007199254740991
        },
        "totalGroups": {
          "type": "integer",
          "minimum": 0,
          "maximum": 9007199254740991
        },
        "truncated": {
          "type": "boolean"
        },
        "stale": {
          "type": "boolean"
        },
        "page": {
          "type": "object",
          "properties": {
            "pages": {
              "type": "integer",
              "minimum": 0,
              "maximum": 9007199254740991
            },
            "items": {
              "type": "integer",
              "minimum": 0,
              "maximum": 9007199254740991
            },
            "pageSize": {
              "type": "integer",
              "minimum": 1,
              "maximum": 9007199254740991
            },
            "offsetStart": {
              "type": "integer",
              "minimum": 0,
              "maximum": 9007199254740991
            },
            "truncated": {
              "type": "boolean"
            }
          },
          "required": [
            "pages",
            "items",
            "pageSize",
            "offsetStart",
            "truncated"
          ],
          "additionalProperties": false
        },
        "groups": {
          "type": "array",
          "items": {
            "type": "object",
            "properties": {
              "groupId": {
                "type": "string"
              },
              "name": {
                "type": "string"
              },
              "shortCode": {
                "type": "string"
              },
              "memberCount": {
                "type": "integer",
                "minimum": -9007199254740991,
                "maximum": 9007199254740991
              }
            },
            "required": [
              "groupId"
            ],
            "additionalProperties": false
          }
        }
      },
      "required": [
        "userId",
        "pageSize",
        "maxPages",
        "totalGroups",
        "truncated",
        "stale",
        "page",
        "groups"
      ],
      "additionalProperties": false
    },
    "vrcxMemo": {
      "type": "object",
      "properties": {
        "editedAt": {
          "type": [
            "string",
            "null"
          ]
        },
        "memo": {
          "type": [
            "string",
            "null"
          ]
        }
      },
      "required": [
        "editedAt",
        "memo"
      ],
      "additionalProperties": false
    }
  },
  "required": [
    "userId",
    "user"
  ],
  "additionalProperties": false
}
```

### vrchat_world_instances_overview
Summarize world instances by access type and region. (read-only)

Input schema:

```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "type": "object",
  "properties": {
    "worldId": {
      "type": "string"
    },
    "name": {
      "type": "string"
    }
  },
  "additionalProperties": false
}
```

Output schema:

```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "type": "object",
  "properties": {
    "worldId": {
      "type": "string"
    },
    "resolvedBy": {
      "type": "string",
      "enum": [
        "id",
        "name"
      ]
    },
    "stale": {
      "type": "boolean"
    },
    "instances": {
      "type": "object",
      "properties": {
        "totalInstances": {
          "type": "integer",
          "minimum": 0,
          "maximum": 9007199254740991
        },
        "totalOccupants": {
          "type": "integer",
          "minimum": 0,
          "maximum": 9007199254740991
        },
        "countsByAccess": {
          "type": "object",
          "propertyNames": {
            "type": "string"
          },
          "additionalProperties": {
            "type": "integer",
            "minimum": 0,
            "maximum": 9007199254740991
          }
        },
        "countsByRegion": {
          "type": "object",
          "propertyNames": {
            "type": "string"
          },
          "additionalProperties": {
            "type": "integer",
            "minimum": 0,
            "maximum": 9007199254740991
          }
        }
      },
      "required": [
        "totalInstances",
        "totalOccupants",
        "countsByAccess",
        "countsByRegion"
      ],
      "additionalProperties": false
    }
  },
  "required": [
    "worldId",
    "resolvedBy",
    "stale",
    "instances"
  ],
  "additionalProperties": false
}
```

### vrchat_world_profile
Get a world by ID or name. For AI usage, request fields aiDisclosure and tags. (read-only)

Input schema:

```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "type": "object",
  "properties": {
    "fields": {
      "type": "array",
      "items": {
        "type": "string"
      }
    },
    "compact": {
      "type": "boolean"
    },
    "maxArrayLength": {
      "type": "integer",
      "exclusiveMinimum": 0,
      "maximum": 9007199254740991
    },
    "worldId": {
      "type": "string"
    },
    "name": {
      "type": "string"
    }
  },
  "additionalProperties": false
}
```

Output schema:

```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "type": "object",
  "properties": {
    "worldId": {
      "type": "string"
    },
    "resolvedBy": {
      "type": "string",
      "enum": [
        "id",
        "name"
      ]
    },
    "stale": {
      "type": "boolean"
    },
    "world": {
      "type": "object",
      "propertyNames": {
        "type": "string"
      },
      "additionalProperties": {}
    },
    "vrcxMemo": {
      "type": "object",
      "properties": {
        "editedAt": {
          "type": [
            "string",
            "null"
          ]
        },
        "memo": {
          "type": [
            "string",
            "null"
          ]
        }
      },
      "required": [
        "editedAt",
        "memo"
      ],
      "additionalProperties": false
    }
  },
  "required": [
    "worldId",
    "resolvedBy",
    "stale",
    "world"
  ],
  "additionalProperties": false
}
```

### vrchat_worlds_favorites
List favorited worlds with compact results. (read-only)

Input schema:

```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "type": "object",
  "properties": {
    "query": {
      "type": "string"
    },
    "pageSize": {
      "type": "integer",
      "minimum": 1,
      "maximum": 100
    },
    "maxPages": {
      "type": "integer",
      "minimum": 1,
      "maximum": 50
    },
    "maxItems": {
      "type": "integer",
      "minimum": 1,
      "maximum": 9007199254740991
    },
    "offset": {
      "type": "integer",
      "minimum": 0,
      "maximum": 9007199254740991
    },
    "featured": {
      "type": "boolean"
    },
    "sort": {
      "type": "string"
    },
    "order": {
      "type": "string"
    },
    "tag": {
      "type": "string"
    },
    "notag": {
      "type": "string"
    },
    "releaseStatus": {
      "type": "string"
    },
    "maxUnityVersion": {
      "type": "string"
    },
    "minUnityVersion": {
      "type": "string"
    },
    "platform": {
      "type": "string"
    },
    "userId": {
      "type": "string"
    },
    "includeTags": {
      "type": "boolean"
    },
    "includeAiUsage": {
      "description": "Include AI labels and notes.",
      "type": "boolean"
    }
  },
  "additionalProperties": false
}
```

Output schema:

```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "type": "object",
  "properties": {
    "total": {
      "type": "integer",
      "minimum": 0,
      "maximum": 9007199254740991
    },
    "stale": {
      "type": "boolean"
    },
    "page": {
      "type": "object",
      "properties": {
        "pages": {
          "type": "integer",
          "minimum": 0,
          "maximum": 9007199254740991
        },
        "items": {
          "type": "integer",
          "minimum": 0,
          "maximum": 9007199254740991
        },
        "pageSize": {
          "type": "integer",
          "minimum": 1,
          "maximum": 9007199254740991
        },
        "offsetStart": {
          "type": "integer",
          "minimum": 0,
          "maximum": 9007199254740991
        },
        "truncated": {
          "type": "boolean"
        }
      },
      "required": [
        "pages",
        "items",
        "pageSize",
        "offsetStart",
        "truncated"
      ],
      "additionalProperties": false
    },
    "worlds": {
      "type": "array",
      "items": {
        "type": "object",
        "properties": {
          "worldId": {
            "type": "string"
          },
          "name": {
            "type": "string"
          },
          "authorId": {
            "type": "string"
          },
          "authorName": {
            "type": "string"
          },
          "capacity": {
            "type": "integer",
            "minimum": -9007199254740991,
            "maximum": 9007199254740991
          },
          "visits": {
            "type": "integer",
            "minimum": -9007199254740991,
            "maximum": 9007199254740991
          },
          "favorites": {
            "type": "integer",
            "minimum": -9007199254740991,
            "maximum": 9007199254740991
          },
          "heat": {
            "type": "integer",
            "minimum": -9007199254740991,
            "maximum": 9007199254740991
          },
          "popularity": {
            "type": "integer",
            "minimum": -9007199254740991,
            "maximum": 9007199254740991
          },
          "releaseStatus": {
            "type": "string"
          },
          "updatedAt": {
            "type": "string"
          },
          "tags": {
            "type": "array",
            "items": {
              "type": "string"
            }
          },
          "aiLabels": {
            "type": "array",
            "items": {
              "type": "string"
            }
          },
          "aiDisclosure": {
            "type": "string"
          },
          "favoriteGroup": {
            "type": "string"
          },
          "favoriteId": {
            "type": "string"
          }
        },
        "required": [
          "worldId",
          "name"
        ],
        "additionalProperties": false
      }
    },
    "notes": {
      "type": "array",
      "items": {
        "type": "string"
      }
    }
  },
  "required": [
    "total",
    "stale",
    "worlds"
  ],
  "additionalProperties": false
}
```

### vrchat_worlds_search
Search worlds by name and return compact results. (read-only)

Input schema:

```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "type": "object",
  "properties": {
    "query": {
      "type": "string"
    },
    "pageSize": {
      "type": "integer",
      "minimum": 1,
      "maximum": 100
    },
    "maxPages": {
      "type": "integer",
      "minimum": 1,
      "maximum": 50
    },
    "maxItems": {
      "type": "integer",
      "minimum": 1,
      "maximum": 9007199254740991
    },
    "offset": {
      "type": "integer",
      "minimum": 0,
      "maximum": 9007199254740991
    },
    "featured": {
      "type": "boolean"
    },
    "sort": {
      "type": "string"
    },
    "order": {
      "type": "string"
    },
    "tag": {
      "type": "string"
    },
    "notag": {
      "type": "string"
    },
    "releaseStatus": {
      "type": "string"
    },
    "maxUnityVersion": {
      "type": "string"
    },
    "minUnityVersion": {
      "type": "string"
    },
    "platform": {
      "type": "string"
    },
    "includeTags": {
      "type": "boolean"
    },
    "includeAiUsage": {
      "description": "Include AI labels and notes.",
      "type": "boolean"
    }
  },
  "required": [
    "query"
  ],
  "additionalProperties": false
}
```

Output schema:

```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "type": "object",
  "properties": {
    "query": {
      "type": "string"
    },
    "total": {
      "type": "integer",
      "minimum": 0,
      "maximum": 9007199254740991
    },
    "stale": {
      "type": "boolean"
    },
    "page": {
      "type": "object",
      "properties": {
        "pages": {
          "type": "integer",
          "minimum": 0,
          "maximum": 9007199254740991
        },
        "items": {
          "type": "integer",
          "minimum": 0,
          "maximum": 9007199254740991
        },
        "pageSize": {
          "type": "integer",
          "minimum": 1,
          "maximum": 9007199254740991
        },
        "offsetStart": {
          "type": "integer",
          "minimum": 0,
          "maximum": 9007199254740991
        },
        "truncated": {
          "type": "boolean"
        }
      },
      "required": [
        "pages",
        "items",
        "pageSize",
        "offsetStart",
        "truncated"
      ],
      "additionalProperties": false
    },
    "worlds": {
      "type": "array",
      "items": {
        "type": "object",
        "properties": {
          "worldId": {
            "type": "string"
          },
          "name": {
            "type": "string"
          },
          "authorId": {
            "type": "string"
          },
          "authorName": {
            "type": "string"
          },
          "capacity": {
            "type": "integer",
            "minimum": -9007199254740991,
            "maximum": 9007199254740991
          },
          "visits": {
            "type": "integer",
            "minimum": -9007199254740991,
            "maximum": 9007199254740991
          },
          "favorites": {
            "type": "integer",
            "minimum": -9007199254740991,
            "maximum": 9007199254740991
          },
          "heat": {
            "type": "integer",
            "minimum": -9007199254740991,
            "maximum": 9007199254740991
          },
          "popularity": {
            "type": "integer",
            "minimum": -9007199254740991,
            "maximum": 9007199254740991
          },
          "releaseStatus": {
            "type": "string"
          },
          "updatedAt": {
            "type": "string"
          },
          "tags": {
            "type": "array",
            "items": {
              "type": "string"
            }
          },
          "aiLabels": {
            "type": "array",
            "items": {
              "type": "string"
            }
          },
          "aiDisclosure": {
            "type": "string"
          },
          "favoriteGroup": {
            "type": "string"
          },
          "favoriteId": {
            "type": "string"
          }
        },
        "required": [
          "worldId",
          "name"
        ],
        "additionalProperties": false
      }
    },
    "notes": {
      "type": "array",
      "items": {
        "type": "string"
      }
    }
  },
  "required": [
    "query",
    "total",
    "stale",
    "worlds"
  ],
  "additionalProperties": false
}
```

### vrcx_db_status
Check the local VRCX database and active user. (read-only)

Input schema:

```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "type": "object",
  "properties": {},
  "additionalProperties": false
}
```

Output schema:

```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "type": "object",
  "properties": {
    "enabled": {
      "type": "boolean"
    },
    "available": {
      "type": "boolean"
    },
    "db": {
      "type": "object",
      "properties": {
        "path": {
          "type": [
            "string",
            "null"
          ]
        },
        "exists": {
          "type": "boolean"
        },
        "source": {
          "type": "string",
          "enum": [
            "config",
            "vrcx_json",
            "default",
            "unknown"
          ]
        }
      },
      "required": [
        "path",
        "exists",
        "source"
      ],
      "additionalProperties": false
    },
    "worldDb": {
      "type": "object",
      "properties": {
        "path": {
          "type": [
            "string",
            "null"
          ]
        },
        "exists": {
          "type": "boolean"
        },
        "source": {
          "type": "string",
          "enum": [
            "config",
            "vrcx_json",
            "default",
            "unknown"
          ]
        }
      },
      "required": [
        "path",
        "exists",
        "source"
      ],
      "additionalProperties": false
    },
    "vrcxJson": {
      "type": "object",
      "properties": {
        "path": {
          "type": [
            "string",
            "null"
          ]
        },
        "exists": {
          "type": "boolean"
        }
      },
      "required": [
        "path",
        "exists"
      ],
      "additionalProperties": false
    },
    "activeUserId": {
      "type": [
        "string",
        "null"
      ]
    },
    "userPrefix": {
      "type": [
        "string",
        "null"
      ]
    },
    "databaseVersion": {
      "anyOf": [
        {
          "type": "integer",
          "minimum": -9007199254740991,
          "maximum": 9007199254740991
        },
        {
          "type": "null"
        }
      ]
    },
    "warnings": {
      "type": "array",
      "items": {
        "type": "string"
      }
    }
  },
  "required": [
    "enabled",
    "available",
    "db",
    "worldDb",
    "vrcxJson",
    "activeUserId",
    "userPrefix",
    "databaseVersion"
  ],
  "additionalProperties": false
}
```

### vrcx_gamelog_world_visits_recent
List recent world visits from VRCX. (read-only)

Input schema:

```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "type": "object",
  "properties": {
    "daysBack": {
      "type": "integer",
      "minimum": 1,
      "maximum": 365
    },
    "limit": {
      "type": "integer",
      "minimum": 1,
      "maximum": 1000
    }
  },
  "additionalProperties": false
}
```

Output schema:

```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "type": "object",
  "properties": {
    "from": {
      "type": "string"
    },
    "limit": {
      "type": "integer",
      "minimum": 1,
      "maximum": 9007199254740991
    },
    "total": {
      "type": "integer",
      "minimum": 0,
      "maximum": 9007199254740991
    },
    "truncated": {
      "type": "boolean"
    },
    "visits": {
      "type": "array",
      "items": {
        "type": "object",
        "properties": {
          "rowId": {
            "type": "integer",
            "minimum": -9007199254740991,
            "maximum": 9007199254740991
          },
          "createdAt": {
            "type": "string"
          },
          "location": {
            "type": "string"
          },
          "worldId": {
            "type": "string"
          },
          "worldName": {
            "type": "string"
          },
          "groupName": {
            "type": [
              "string",
              "null"
            ]
          },
          "groupId": {
            "type": "string"
          },
          "accessType": {
            "type": "string"
          },
          "region": {
            "type": "string"
          },
          "timeMs": {
            "type": "integer",
            "minimum": 0,
            "maximum": 9007199254740991
          }
        },
        "required": [
          "rowId",
          "createdAt",
          "location"
        ],
        "additionalProperties": false
      }
    }
  },
  "required": [
    "from",
    "limit",
    "total",
    "truncated",
    "visits"
  ],
  "additionalProperties": false
}
```

### vrcx_instances_recent
List recent VRCX sessions from OnPlayerLeft entries. (read-only)

Input schema:

```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "type": "object",
  "properties": {
    "daysBack": {
      "type": "integer",
      "minimum": 1,
      "maximum": 365
    },
    "limit": {
      "type": "integer",
      "minimum": 1,
      "maximum": 1000
    }
  },
  "additionalProperties": false
}
```

Output schema:

```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "type": "object",
  "properties": {
    "from": {
      "type": "string"
    },
    "limit": {
      "type": "integer",
      "minimum": 1,
      "maximum": 9007199254740991
    },
    "total": {
      "type": "integer",
      "minimum": 0,
      "maximum": 9007199254740991
    },
    "truncated": {
      "type": "boolean"
    },
    "activeUserId": {
      "type": "string"
    },
    "sessions": {
      "type": "array",
      "items": {
        "type": "object",
        "properties": {
          "rowId": {
            "type": "integer",
            "minimum": -9007199254740991,
            "maximum": 9007199254740991
          },
          "location": {
            "type": "string"
          },
          "joinTime": {
            "type": [
              "string",
              "null"
            ]
          },
          "leaveTime": {
            "type": "string"
          },
          "durationMs": {
            "type": "integer",
            "minimum": 0,
            "maximum": 9007199254740991
          },
          "worldId": {
            "type": "string"
          },
          "worldName": {
            "type": "string"
          },
          "groupName": {
            "type": [
              "string",
              "null"
            ]
          },
          "groupId": {
            "type": "string"
          },
          "accessType": {
            "type": "string"
          },
          "region": {
            "type": "string"
          }
        },
        "required": [
          "rowId",
          "location",
          "joinTime",
          "leaveTime",
          "durationMs"
        ],
        "additionalProperties": false
      }
    }
  },
  "required": [
    "from",
    "limit",
    "total",
    "truncated",
    "sessions"
  ],
  "additionalProperties": false
}
```

### vrcx_memos_avatar_get
Get a VRCX avatar memo by avatarId. (read-only)

Input schema:

```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "type": "object",
  "properties": {
    "avatarId": {
      "type": "string"
    }
  },
  "required": [
    "avatarId"
  ],
  "additionalProperties": false
}
```

Output schema:

```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "type": "object",
  "properties": {
    "avatarId": {
      "type": "string"
    },
    "editedAt": {
      "type": [
        "string",
        "null"
      ]
    },
    "memo": {
      "type": [
        "string",
        "null"
      ]
    }
  },
  "required": [
    "avatarId",
    "editedAt",
    "memo"
  ],
  "additionalProperties": false
}
```

### vrcx_memos_user_get
Get a VRCX user memo by userId. (read-only)

Input schema:

```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "type": "object",
  "properties": {
    "userId": {
      "type": "string"
    }
  },
  "required": [
    "userId"
  ],
  "additionalProperties": false
}
```

Output schema:

```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "type": "object",
  "properties": {
    "userId": {
      "type": "string"
    },
    "editedAt": {
      "type": [
        "string",
        "null"
      ]
    },
    "memo": {
      "type": [
        "string",
        "null"
      ]
    }
  },
  "required": [
    "userId",
    "editedAt",
    "memo"
  ],
  "additionalProperties": false
}
```

### vrcx_memos_world_get
Get a VRCX world memo by worldId. (read-only)

Input schema:

```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "type": "object",
  "properties": {
    "worldId": {
      "type": "string"
    }
  },
  "required": [
    "worldId"
  ],
  "additionalProperties": false
}
```

Output schema:

```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "type": "object",
  "properties": {
    "worldId": {
      "type": "string"
    },
    "editedAt": {
      "type": [
        "string",
        "null"
      ]
    },
    "memo": {
      "type": [
        "string",
        "null"
      ]
    }
  },
  "required": [
    "worldId",
    "editedAt",
    "memo"
  ],
  "additionalProperties": false
}
```

### vrcx_user_relationship_sessions
List recent VRCX sessions shared with a user. (read-only)

Input schema:

```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "type": "object",
  "properties": {
    "userId": {
      "type": "string"
    },
    "displayName": {
      "type": "string",
      "minLength": 1
    },
    "limit": {
      "type": "integer",
      "minimum": 1,
      "maximum": 500
    }
  },
  "additionalProperties": false
}
```

Output schema:

```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "type": "object",
  "properties": {
    "query": {
      "type": "object",
      "properties": {
        "userId": {
          "type": "string"
        },
        "displayName": {
          "type": "string"
        }
      },
      "additionalProperties": false
    },
    "resolvedBy": {
      "type": "string",
      "enum": [
        "userId",
        "displayName",
        "none"
      ]
    },
    "resolvedUserId": {
      "type": [
        "string",
        "null"
      ]
    },
    "total": {
      "type": "integer",
      "minimum": 0,
      "maximum": 9007199254740991
    },
    "limit": {
      "type": "integer",
      "minimum": 1,
      "maximum": 9007199254740991
    },
    "truncated": {
      "type": "boolean"
    },
    "sessions": {
      "type": "array",
      "items": {
        "type": "object",
        "properties": {
          "rowId": {
            "type": "integer",
            "minimum": -9007199254740991,
            "maximum": 9007199254740991
          },
          "location": {
            "type": "string"
          },
          "joinTime": {
            "type": [
              "string",
              "null"
            ]
          },
          "leaveTime": {
            "type": "string"
          },
          "durationMs": {
            "type": "integer",
            "minimum": 0,
            "maximum": 9007199254740991
          },
          "worldId": {
            "type": "string"
          },
          "worldName": {
            "type": "string"
          },
          "groupName": {
            "type": [
              "string",
              "null"
            ]
          },
          "groupId": {
            "type": "string"
          },
          "accessType": {
            "type": "string"
          },
          "region": {
            "type": "string"
          },
          "displayName": {
            "type": "string"
          }
        },
        "required": [
          "rowId",
          "location",
          "joinTime",
          "leaveTime",
          "durationMs"
        ],
        "additionalProperties": false
      }
    }
  },
  "required": [
    "query",
    "resolvedBy",
    "resolvedUserId",
    "total",
    "limit",
    "truncated",
    "sessions"
  ],
  "additionalProperties": false
}
```

### vrcx_user_relationship_summary
Summarize VRCX time together, joins and last seen. (read-only)

Input schema:

```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "type": "object",
  "properties": {
    "userId": {
      "type": "string"
    },
    "displayName": {
      "type": "string",
      "minLength": 1
    }
  },
  "additionalProperties": false
}
```

Output schema:

```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "type": "object",
  "properties": {
    "query": {
      "type": "object",
      "properties": {
        "userId": {
          "type": "string"
        },
        "displayName": {
          "type": "string"
        }
      },
      "additionalProperties": false
    },
    "resolvedBy": {
      "type": "string",
      "enum": [
        "userId",
        "displayName",
        "none"
      ]
    },
    "resolvedUserId": {
      "type": [
        "string",
        "null"
      ]
    },
    "displayName": {
      "type": [
        "string",
        "null"
      ]
    },
    "lastSeen": {
      "type": [
        "string",
        "null"
      ]
    },
    "joinCount": {
      "type": "integer",
      "minimum": 0,
      "maximum": 9007199254740991
    },
    "timeSpentMs": {
      "type": "integer",
      "minimum": 0,
      "maximum": 9007199254740991
    },
    "timeSpentHours": {
      "type": "number",
      "minimum": 0
    },
    "hasData": {
      "type": "boolean"
    }
  },
  "required": [
    "query",
    "resolvedBy",
    "resolvedUserId",
    "displayName",
    "lastSeen",
    "joinCount",
    "timeSpentMs",
    "timeSpentHours",
    "hasData"
  ],
  "additionalProperties": false
}
```


## Cache tools
### vrchat_cache_invalidate
Invalidate cached data (local-only). (write)

Input schema:

```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "type": "object",
  "properties": {
    "scope": {
      "type": "string",
      "enum": [
        "all",
        "area",
        "key"
      ]
    },
    "area": {
      "type": "string"
    },
    "key": {
      "type": "string"
    }
  },
  "additionalProperties": false
}
```

Output schema:

```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "type": "object",
  "properties": {
    "enabled": {
      "type": "boolean"
    },
    "cleared": {
      "type": "integer",
      "minimum": 0,
      "maximum": 9007199254740991
    },
    "scope": {
      "type": "string"
    },
    "area": {
      "type": "string"
    },
    "key": {
      "type": "string"
    }
  },
  "required": [
    "enabled",
    "cleared",
    "scope"
  ],
  "additionalProperties": false
}
```


## System tools
### vrchat_config_get
Fetch API config. (read-only)

Input schema:

```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "type": "object",
  "properties": {
    "fields": {
      "type": "array",
      "items": {
        "type": "string"
      },
      "description": "Fields to keep."
    },
    "compact": {
      "type": "boolean",
      "description": "Compact response."
    },
    "maxArrayLength": {
      "type": "integer",
      "exclusiveMinimum": 0,
      "maximum": 9007199254740991,
      "description": "Max array items."
    },
    "includeMeta": {
      "type": "boolean",
      "description": "Include URL/page metadata."
    },
    "page": {
      "type": "object",
      "properties": {
        "enabled": {
          "type": "boolean",
          "description": "Enable paging."
        },
        "size": {
          "type": "integer",
          "minimum": 1,
          "maximum": 9007199254740991,
          "description": "Items/page."
        },
        "maxPages": {
          "type": "integer",
          "minimum": 1,
          "maximum": 9007199254740991,
          "description": "Max pages."
        },
        "maxItems": {
          "type": "integer",
          "minimum": 1,
          "maximum": 9007199254740991,
          "description": "Max items."
        },
        "offset": {
          "type": "integer",
          "minimum": 0,
          "maximum": 9007199254740991,
          "description": "Start offset."
        }
      },
      "additionalProperties": false,
      "description": "Paging controls."
    }
  },
  "additionalProperties": false
}
```

Output schema:

```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "type": "object",
  "properties": {
    "data": {},
    "url": {
      "type": "string"
    },
    "page": {
      "type": "object",
      "properties": {
        "pages": {
          "type": "integer",
          "minimum": 0,
          "maximum": 9007199254740991
        },
        "items": {
          "type": "integer",
          "minimum": 0,
          "maximum": 9007199254740991
        },
        "pageSize": {
          "type": "integer",
          "minimum": 1,
          "maximum": 9007199254740991
        },
        "offsetStart": {
          "type": "integer",
          "minimum": 0,
          "maximum": 9007199254740991
        },
        "truncated": {
          "type": "boolean"
        }
      },
      "required": [
        "pages",
        "items",
        "pageSize",
        "offsetStart",
        "truncated"
      ],
      "additionalProperties": false
    }
  },
  "required": [
    "data"
  ],
  "additionalProperties": false
}
```

### vrchat_operation_details
Look up API parameters and body by operationId. (read-only)

Input schema:

```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "type": "object",
  "properties": {
    "operationId": {
      "type": "string",
      "description": "VRChat OpenAPI operationId."
    }
  },
  "required": [
    "operationId"
  ],
  "additionalProperties": false
}
```

Output schema:

```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "type": "object",
  "properties": {
    "operationId": {
      "type": "string"
    },
    "method": {
      "type": "string"
    },
    "path": {
      "type": "string"
    },
    "summary": {
      "type": "string"
    },
    "description": {
      "type": "string"
    },
    "generatedToolStatus": {
      "type": "string",
      "enum": [
        "available",
        "blocked_by_policy",
        "curated_replacement",
        "hard_skipped",
        "disabled_by_config",
        "not_allowlisted"
      ]
    },
    "generatedToolName": {
      "type": "string"
    },
    "curatedToolName": {
      "type": "string"
    },
    "blockedReason": {
      "type": "string"
    },
    "parameters": {
      "type": "array",
      "items": {
        "type": "object",
        "properties": {
          "name": {
            "type": "string"
          },
          "in": {
            "type": "string",
            "enum": [
              "path",
              "query",
              "header",
              "cookie"
            ]
          },
          "required": {
            "type": "boolean"
          },
          "description": {
            "type": "string"
          },
          "schemaRef": {
            "type": "string"
          },
          "schema": {}
        },
        "required": [
          "name",
          "in",
          "required"
        ],
        "additionalProperties": false
      }
    },
    "requestBody": {
      "type": "object",
      "properties": {
        "required": {
          "type": "boolean"
        },
        "description": {
          "type": "string"
        },
        "contentTypes": {
          "type": "array",
          "items": {
            "type": "string"
          }
        },
        "schemaRef": {
          "type": "string"
        },
        "schema": {}
      },
      "required": [
        "required"
      ],
      "additionalProperties": false
    }
  },
  "required": [
    "operationId",
    "method",
    "path",
    "generatedToolStatus",
    "parameters"
  ],
  "additionalProperties": false
}
```

### vrchat_operations
Find API operation IDs and which tools can call them. (read-only)

Input schema:

```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "type": "object",
  "properties": {
    "kind": {
      "type": "string",
      "enum": [
        "read",
        "write",
        "delete"
      ],
      "description": "Operation kind."
    },
    "view": {
      "type": "string",
      "enum": [
        "available",
        "all"
      ],
      "description": "Include unavailable operations."
    },
    "query": {
      "type": "string",
      "description": "Search IDs, paths and text."
    },
    "limit": {
      "type": "integer",
      "minimum": 1,
      "maximum": 500,
      "description": "Max operations."
    }
  },
  "additionalProperties": false
}
```

Output schema:

```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "type": "object",
  "properties": {
    "total": {
      "type": "integer",
      "minimum": 0,
      "maximum": 9007199254740991
    },
    "truncated": {
      "type": "boolean"
    },
    "operations": {
      "type": "array",
      "items": {
        "type": "object",
        "properties": {
          "operationId": {
            "type": "string"
          },
          "kind": {
            "type": "string",
            "enum": [
              "read",
              "write",
              "delete"
            ]
          },
          "method": {
            "type": "string"
          },
          "path": {
            "type": "string"
          },
          "summary": {
            "type": "string"
          },
          "description": {
            "type": "string"
          },
          "generatedToolStatus": {
            "type": "string",
            "enum": [
              "available",
              "blocked_by_policy",
              "curated_replacement",
              "hard_skipped",
              "disabled_by_config",
              "not_allowlisted"
            ]
          },
          "generatedToolName": {
            "type": "string"
          },
          "curatedToolName": {
            "type": "string"
          },
          "blockedReason": {
            "type": "string"
          }
        },
        "required": [
          "operationId",
          "kind",
          "method",
          "path",
          "generatedToolStatus"
        ],
        "additionalProperties": false
      }
    }
  },
  "required": [
    "total",
    "truncated",
    "operations"
  ],
  "additionalProperties": false
}
```

### vrchat_system_time
Get current system time. (read-only)

Input schema:

```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "type": "object",
  "properties": {
    "fields": {
      "type": "array",
      "items": {
        "type": "string"
      },
      "description": "Fields to keep."
    },
    "compact": {
      "type": "boolean",
      "description": "Compact response."
    },
    "maxArrayLength": {
      "type": "integer",
      "exclusiveMinimum": 0,
      "maximum": 9007199254740991,
      "description": "Max array items."
    },
    "includeMeta": {
      "type": "boolean",
      "description": "Include URL/page metadata."
    },
    "page": {
      "type": "object",
      "properties": {
        "enabled": {
          "type": "boolean",
          "description": "Enable paging."
        },
        "size": {
          "type": "integer",
          "minimum": 1,
          "maximum": 9007199254740991,
          "description": "Items/page."
        },
        "maxPages": {
          "type": "integer",
          "minimum": 1,
          "maximum": 9007199254740991,
          "description": "Max pages."
        },
        "maxItems": {
          "type": "integer",
          "minimum": 1,
          "maximum": 9007199254740991,
          "description": "Max items."
        },
        "offset": {
          "type": "integer",
          "minimum": 0,
          "maximum": 9007199254740991,
          "description": "Start offset."
        }
      },
      "additionalProperties": false,
      "description": "Paging controls."
    }
  },
  "additionalProperties": false
}
```

Output schema:

```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "type": "object",
  "properties": {
    "data": {},
    "url": {
      "type": "string"
    },
    "page": {
      "type": "object",
      "properties": {
        "pages": {
          "type": "integer",
          "minimum": 0,
          "maximum": 9007199254740991
        },
        "items": {
          "type": "integer",
          "minimum": 0,
          "maximum": 9007199254740991
        },
        "pageSize": {
          "type": "integer",
          "minimum": 1,
          "maximum": 9007199254740991
        },
        "offsetStart": {
          "type": "integer",
          "minimum": 0,
          "maximum": 9007199254740991
        },
        "truncated": {
          "type": "boolean"
        }
      },
      "required": [
        "pages",
        "items",
        "pageSize",
        "offsetStart",
        "truncated"
      ],
      "additionalProperties": false
    }
  },
  "required": [
    "data"
  ],
  "additionalProperties": false
}
```


## Auth tools
### vrchat_auth_begin
Open the local login page. Enter credentials and codes only in the browser. (write)

Input schema:

```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "default": {},
  "type": "object",
  "properties": {},
  "additionalProperties": false
}
```

Output schema:

```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "type": "object",
  "properties": {
    "url": {
      "type": "string"
    }
  },
  "required": [
    "url"
  ],
  "additionalProperties": false
}
```

### vrchat_auth_logout
Logout and clear session. (write)

Input schema:

```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "default": {},
  "type": "object",
  "properties": {},
  "additionalProperties": false
}
```

Output schema:

```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "type": "object",
  "properties": {
    "loggedIn": {
      "type": "boolean"
    },
    "pendingTwoFactor": {
      "type": "string",
      "enum": [
        "totp",
        "emailOtp"
      ]
    }
  },
  "required": [
    "loggedIn"
  ],
  "additionalProperties": false
}
```

### vrchat_auth_status
Check local session status, including any pending browser verification. (read-only)

Input schema:

```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "default": {},
  "type": "object",
  "properties": {},
  "additionalProperties": false
}
```

Output schema:

```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "type": "object",
  "properties": {
    "loggedIn": {
      "type": "boolean"
    },
    "pendingTwoFactor": {
      "type": "string",
      "enum": [
        "totp",
        "emailOtp"
      ]
    }
  },
  "required": [
    "loggedIn"
  ],
  "additionalProperties": false
}
```


## Optional raw tool
### vrchat_call
Call a VRChat OpenAPI operation by operationId. (write)

Input schema:

```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "type": "object",
  "properties": {
    "operationId": {
      "type": "string"
    },
    "params": {
      "type": "object",
      "propertyNames": {
        "type": "string"
      },
      "additionalProperties": {}
    },
    "body": {},
    "options": {
      "type": "object",
      "properties": {
        "dryRun": {
          "type": "boolean"
        },
        "rawResponse": {
          "type": "boolean"
        }
      },
      "additionalProperties": false
    }
  },
  "required": [
    "operationId"
  ],
  "additionalProperties": false
}
```

Output schema:

```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "type": "object",
  "properties": {
    "url": {
      "type": "string"
    },
    "status": {
      "type": "number"
    },
    "headers": {
      "type": "object",
      "propertyNames": {
        "type": "string"
      },
      "additionalProperties": {
        "type": "string"
      }
    },
    "data": {},
    "dryRun": {
      "type": "boolean"
    }
  },
  "required": [
    "url"
  ],
  "additionalProperties": false
}
```


## Auto-generated read router (GET operations)
Use `vrchat_read` with `operationId` plus OpenAPI path/query/header/cookie values under `params`. Use `vrchat_operations` to discover operationIds and `vrchat_operation_details` for exact per-operation parameter schemas.
Generated read input schema:

```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "type": "object",
  "properties": {
    "operationId": {
      "type": "string",
      "minLength": 1,
      "description": "OpenAPI operationId."
    },
    "params": {
      "type": "object",
      "propertyNames": {
        "type": "string"
      },
      "additionalProperties": {},
      "description": "OpenAPI params."
    },
    "fields": {
      "type": "array",
      "items": {
        "type": "string"
      },
      "description": "Fields to keep."
    },
    "compact": {
      "type": "boolean",
      "description": "Compact response."
    },
    "maxArrayLength": {
      "type": "integer",
      "exclusiveMinimum": 0,
      "maximum": 9007199254740991,
      "description": "Max array items."
    },
    "includeMeta": {
      "type": "boolean",
      "description": "Include URL/page metadata."
    },
    "page": {
      "type": "object",
      "properties": {
        "enabled": {
          "type": "boolean",
          "description": "Enable paging."
        },
        "size": {
          "type": "integer",
          "minimum": 1,
          "maximum": 9007199254740991,
          "description": "Items/page."
        },
        "maxPages": {
          "type": "integer",
          "minimum": 1,
          "maximum": 9007199254740991,
          "description": "Max pages."
        },
        "maxItems": {
          "type": "integer",
          "minimum": 1,
          "maximum": 9007199254740991,
          "description": "Max items."
        },
        "offset": {
          "type": "integer",
          "minimum": 0,
          "maximum": 9007199254740991,
          "description": "Start offset."
        }
      },
      "additionalProperties": false,
      "description": "Paging controls."
    }
  },
  "required": [
    "operationId"
  ],
  "additionalProperties": {}
}
```

Generated output uses a compact envelope; exact API response content is under `data` and optional metadata may be present when requested:

```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "type": "object",
  "properties": {
    "data": {
      "description": "VRChat API response data."
    }
  },
  "required": [
    "data"
  ],
  "additionalProperties": {}
}
```

- `checkUserExists` via `vrchat_read` (GET /auth/exists) - Read VRChat API: Check User Exists.
- `checkUserPersistenceExists` via `vrchat_read` (GET /users/{userId}/{worldId}/persist/exists) - Read VRChat API: Check User Persistence Exists.
- `downloadFileVersion` via `vrchat_read` (GET /file/{fileId}/{versionId}) - Read VRChat API: Download File Version.
- `getAccountStanding` via `vrchat_read` (GET /auth/user/accountStanding) - Read VRChat API: Get Account Standing.
- `getActiveInstances` via `vrchat_read` (GET /instances/active) - Read VRChat API: List Active Instances.
- `getActiveLicenses` via `vrchat_read` (GET /economy/licenses/active) - Read VRChat API: Get Active Licenses.
- `getActiveWorlds` via `vrchat_read` (GET /worlds/active) - Read VRChat API: List Active Worlds.
- `getAdminAssetBundle` via `vrchat_read` (GET /adminassetbundles/{adminAssetBundleId}) - Read VRChat API: Get AdminAssetBundle.
- `getAgeVerificationStatus` via `vrchat_read` (GET /ageVerification/status) - Read VRChat API: Get Age Verification Status.
- `getAssignedPermissions` via `vrchat_read` (GET /auth/permissions) - Read VRChat API: Get Assigned Permissions.
- `getAvatarStyles` via `vrchat_read` (GET /avatarStyles) - Read VRChat API: Get Avatar Styles.
- `getBalance` via `vrchat_read` (GET /user/{userId}/balance) - Read VRChat API: Get Balance.
- `getBeta` via `vrchat_read` (GET /beta/{betaName}) - Read VRChat API: Get Beta Program.
- `getBetaRegistration` via `vrchat_read` (GET /beta/{betaName}/register) - Read VRChat API: Get Beta Registration.
- `getBlockedGroups` via `vrchat_read` (GET /users/{userId}/groups/userblocked) - Read VRChat API: Get User Group Blocks.
- `getBulkGiftPurchases` via `vrchat_read` (GET /user/bulk/gift/purchases) - Read VRChat API: Get Bulk Gift Purchases.
- `getContentAgreementStatus` via `vrchat_read` (GET /agreement) - Read VRChat API: Get Content Agreement Status.
- `getCosmetics` via `vrchat_read` (GET /cosmetics/index/{itemType}) - Read VRChat API: List Cosmetics.
- `getCSS` via `vrchat_read` (GET /css/app.css) - Read VRChat API: Download CSS.
- `getCurrentOnlineUsers` via `vrchat_read` (GET /visits) - Read VRChat API: Current Online Users.
- `getCurrentSubscriptions` via `vrchat_read` (GET /auth/user/subscription) - Read VRChat API: Get Current Subscriptions.
- `getEarningsMetrics` via `vrchat_read` (GET /economy/metrics/earnings) - Read VRChat API: Get Earnings Metrics.
- `getEconomyAccount` via `vrchat_read` (GET /user/{userId}/economy/account) - Read VRChat API: Get Economy Account.
- `getEconomyBalance` via `vrchat_read` (GET /user/{userId}/economy/balance) - Read VRChat API: Get Economy Balance.
- `getEconomyBalances` via `vrchat_read` (GET /user/{userId}/economy/balances) - Read VRChat API: Get Economy Balances.
- `getEconomyPayouts` via `vrchat_read` (GET /user/{userId}/economy/payouts/list) - Read VRChat API: Get Economy Payouts.
- `getEconomyPayoutStatus` via `vrchat_read` (GET /user/{userId}/economy/payouts/status) - Read VRChat API: Get Economy Payout Status.
- `getEconomyStatus` via `vrchat_read` (GET /economy/status) - Read VRChat API: Get Economy Status.
- `getEconomySubscriptions` via `vrchat_read` (GET /economy/subscriptions) - Read VRChat API: List Economy Subscriptions.
- `getFavoriteGroupContents` via `vrchat_read` (GET /favorites/groups/{favoriteGroupType}/{favoriteGroupName}) - Read VRChat API: List Favorite Group Contents.
- `getFavoriteGroupsByType` via `vrchat_read` (GET /favorites/groups/{favoriteGroupType}) - Read VRChat API: List Favorite Groups By Type.
- `getFeaturedCalendarEvents` via `vrchat_read` (GET /calendar/featured) - Read VRChat API: List featured calendar events.
- `getFile` via `vrchat_read` (GET /file/{fileId}) - Read VRChat API: Show File.
- `getFileAnalysis` via `vrchat_read` (GET /analysis/{fileId}/{versionId}) - Read VRChat API: Get File Version Analysis.
- `getFileAnalysisSecurity` via `vrchat_read` (GET /analysis/{fileId}/{versionId}/security) - Read VRChat API: Get File Version Analysis Security.
- `getFileAnalysisStandard` via `vrchat_read` (GET /analysis/{fileId}/{versionId}/standard) - Read VRChat API: Get File Version Analysis Standard.
- `getFileDataUploadStatus` via `vrchat_read` (GET /file/{fileId}/{versionId}/{fileType}/status) - Read VRChat API: Check FileData Upload Status.
- `getFiles` via `vrchat_read` (GET /files) - Read VRChat API: List Files.
- `getFollowedCalendarEvents` via `vrchat_read` (GET /calendar/following) - Read VRChat API: List followed calendar events.
- `getFriendStatus` via `vrchat_read` (GET /user/{userId}/friendStatus) - Read VRChat API: Check Friend Status.
- `getFrontendBranches` via `vrchat_read` (GET /frontend/branches) - Read VRChat API: List Frontend Branches.
- `getGlobalAvatarModerations` via `vrchat_read` (GET /auth/user/avatarmoderations) - Read VRChat API: Get Global Avatar Moderations.
- `getGlobalInventory` via `vrchat_read` (GET /inventory/global) - Read VRChat API: Get Global Inventory.
- `getGroupAuditLogEntryTypes` via `vrchat_read` (GET /groups/{groupId}/auditLogTypes) - Read VRChat API: Get Group Audit Log Entry Types.
- `getGroupAuditLogs` via `vrchat_read` (GET /groups/{groupId}/auditLogs) - Read VRChat API: Get Group Audit Logs.
- `getGroupBans` via `vrchat_read` (GET /groups/{groupId}/bans) - Read VRChat API: Get Group Bans.
- `getGroupCalendarEventICS` via `vrchat_read` (GET /calendar/{groupId}/{calendarId}.ics) - Read VRChat API: Download calendar event as ICS.
- `getGroupGalleryImages` via `vrchat_read` (GET /groups/{groupId}/galleries/{groupGalleryId}) - Read VRChat API: Get Group Gallery Images.
- `getGroupInvites` via `vrchat_read` (GET /groups/{groupId}/invites) - Read VRChat API: Get Group Invites Sent.
- `getGroupMember` via `vrchat_read` (GET /groups/{groupId}/members/{userId}) - Read VRChat API: Get Group Member.
- `getGroupNameplateImage` via `vrchat_read` (GET /groups/{groupId}/nameplate/image) - Read VRChat API: Get Group Nameplate Image.
- `getGroupPermissions` via `vrchat_read` (GET /groups/{groupId}/permissions) - Read VRChat API: List Group Permissions.
- `getGroupRequests` via `vrchat_read` (GET /groups/{groupId}/requests) - Read VRChat API: Get Group Join Requests.
- `getGroupTransferability` via `vrchat_read` (GET /groups/{groupId}/transfer) - Read VRChat API: Get Group Transferability.
- `getHealth` via `vrchat_read` (GET /health) - Read VRChat API: Check API Health.
- `getImpostorQueueStats` via `vrchat_read` (GET /avatars/impostor/queue/stats) - Read VRChat API: Get Impostor Queue Stats.
- `getInfoPush` via `vrchat_read` (GET /infoPush) - Read VRChat API: Show Information Notices.
- `getInfoPushContent` via `vrchat_read` (GET /infoPush/{entryId}/content) - Read VRChat API: Get Content Shelf Results.
- `getInstance` via `vrchat_read` (GET /instances/{worldId}:{instanceId}) - Read VRChat API: Get Instance.
- `getInstanceByShortName` via `vrchat_read` (GET /instances/s/{shortName}) - Read VRChat API: Get Instance By Short Name.
- `getInstanceCategories` via `vrchat_read` (GET /instanceCategories) - Read VRChat API: List Instance Categories.
- `getInstanceCount` via `vrchat_read` (GET /instances/count) - Read VRChat API: Get Instance Count.
- `getInstanceVibes` via `vrchat_read` (GET /instanceVibes) - Read VRChat API: List Instance Vibes.
- `getInterestsAndPreferences` via `vrchat_read` (GET /auth/user/interestsAndPreferences) - Read VRChat API: Get Interests and Preferences.
- `getInventory` via `vrchat_read` (GET /inventory) - Read VRChat API: Get Inventory.
- `getInventoryCollections` via `vrchat_read` (GET /inventory/collections) - Read VRChat API: List Inventory Collections.
- `getInventoryDrops` via `vrchat_read` (GET /inventory/drops) - Read VRChat API: List Inventory Drops.
- `getInventoryTemplate` via `vrchat_read` (GET /inventory/template/{inventoryTemplateId}) - Read VRChat API: Get Inventory Template.
- `getInvitedGroups` via `vrchat_read` (GET /users/{userId}/groups/invited) - Read VRChat API: Get User Group Invited.
- `getInviteMessage` via `vrchat_read` (GET /message/{userId}/{messageType}/{slot}) - Read VRChat API: Get Invite Message.
- `getInviteMessages` via `vrchat_read` (GET /message/{userId}/{messageType}) - Read VRChat API: List Invite Messages.
- `getJam` via `vrchat_read` (GET /jams/{jamId}) - Read VRChat API: Show jam information.
- `getJams` via `vrchat_read` (GET /jams) - Read VRChat API: Show jams list.
- `getJamSubmissions` via `vrchat_read` (GET /jams/{jamId}/submissions) - Read VRChat API: Show jam submissions.
- `getJavaScript` via `vrchat_read` (GET /js/app.js) - Read VRChat API: Download JavaScript.
- `getLicensedAvatars` via `vrchat_read` (GET /avatars/licensed) - Read VRChat API: List Licensed Avatars.
- `getLicenseGroup` via `vrchat_read` (GET /licenseGroups/{licenseGroupId}) - Read VRChat API: Get License Group.
- `getModerationReports` via `vrchat_read` (GET /moderationReports) - Read VRChat API: Get Moderation Reports.
- `getMutualFriends` via `vrchat_read` (GET /users/{userId}/mutuals/friends) - Read VRChat API: Get User Mutual Friends.
- `getMutualGroups` via `vrchat_read` (GET /users/{userId}/mutuals/groups) - Read VRChat API: Get User Mutual Groups.
- `getMutuals` via `vrchat_read` (GET /users/{userId}/mutuals) - Read VRChat API: Get User Mutuals.
- `getNotification` via `vrchat_read` (GET /auth/user/notifications/{notificationId}) - Read VRChat API: Show notification.
- `getNotificationV2` via `vrchat_read` (GET /notifications/{notificationId}) - Read VRChat API: Get NotificationV2.
- `getOwnAvatar` via `vrchat_read` (GET /users/{userId}/avatar) - Read VRChat API: Get Own Avatar.
- `getOwnInventoryItem` via `vrchat_read` (GET /inventory/{inventoryItemId}) - Read VRChat API: Get Own Inventory Item.
- `getPermission` via `vrchat_read` (GET /permissions/{permissionId}) - Read VRChat API: Get Permission.
- `getPlayerModerations` via `vrchat_read` (GET /auth/user/playermoderations) - Read VRChat API: Search Player Moderations.
- `getPrint` via `vrchat_read` (GET /prints/{printId}) - Read VRChat API: Get Print.
- `getPrivateProfile` via `vrchat_read` (GET /profile/{userId}/private) - Read VRChat API: Get Private Profile.
- `getProductListing` via `vrchat_read` (GET /listing/{productId}) - Read VRChat API: Get Product Listing.
- `getProductListingAlternate` via `vrchat_read` (GET /products/{productId}) - Read VRChat API: Get Product Listing (alternate).
- `getProductListingProducts` via `vrchat_read` (GET /listing/{productId}/products) - Read VRChat API: Get Product Listing Products.
- `getProductListings` via `vrchat_read` (GET /user/{userId}/listings) - Read VRChat API: Get User Product Listings.
- `getProductPurchase` via `vrchat_read` (GET /economy/purchases/{productPurchaseId}) - Read VRChat API: Get Product Purchase.
- `getProductPurchaseHistory` via `vrchat_read` (GET /user/{userId}/economy/transactions) - Read VRChat API: Get Product Purchase History.
- `getProductPurchases` via `vrchat_read` (GET /economy/purchases) - Read VRChat API: Get Product Purchases.
- `getProductPurchaseStacks` via `vrchat_read` (GET /economy/purchases/{productPurchaseId}/stacks) - Read VRChat API: Get Product Purchase Stacks.
- `getProp` via `vrchat_read` (GET /props/{propId}) - Read VRChat API: Get Prop.
- `getPublicProfile` via `vrchat_read` (GET /profile/{userId}) - Read VRChat API: Get Public Profile.
- `getRecentLocations` via `vrchat_read` (GET /instances/recent) - Read VRChat API: List Recent Locations.
- `getRecentSubscription` via `vrchat_read` (GET /user/subscription/recent) - Read VRChat API: Get Recent Subscription.
- `getRecentWorlds` via `vrchat_read` (GET /worlds/recent) - Read VRChat API: List Recent Worlds.
- `getShortName` via `vrchat_read` (GET /instances/{worldId}:{instanceId}/shortName) - Read VRChat API: Get Instance Short Name.
- `getSteamTransaction` via `vrchat_read` (GET /steam/transactions/{transactionId}) - Read VRChat API: Get Steam Transaction.
- `getSteamTransactions` via `vrchat_read` (GET /steam/transactions) - Read VRChat API: List Steam Transactions.
- `getStore` via `vrchat_read` (GET /economy/store) - Read VRChat API: Get Store.
- `getStoreShelves` via `vrchat_read` (GET /economy/store/shelves) - Read VRChat API: Get Store Shelves.
- `getSubscriptions` via `vrchat_read` (GET /subscriptions) - Read VRChat API: List Subscriptions.
- `getTokenBundles` via `vrchat_read` (GET /tokenBundles) - Read VRChat API: List Token Bundles.
- `getUserAllGroupPermissions` via `vrchat_read` (GET /users/{userId}/groups/permissions) - Read VRChat API: Get user's permissions for all joined groups.
- `getUserClientConfig` via `vrchat_read` (GET /users/{userId}/clientConfig) - Read VRChat API: Get User Client Config.
- `getUserCosmetics` via `vrchat_read` (GET /user/{userId}/cosmetics) - Read VRChat API: List User Cosmetics.
- `getUserFeedback` via `vrchat_read` (GET /users/{userId}/feedback) - Read VRChat API: Get User Feedback.
- `getUserGroupInstances` via `vrchat_read` (GET /users/{userId}/instances/groups) - Read VRChat API: Get User Group Instances.
- `getUserGroupInstancesForGroup` via `vrchat_read` (GET /users/{userId}/instances/groups/{groupId}) - Read VRChat API: Get User Group Instances for a specific Group.
- `getUserGroupRequests` via `vrchat_read` (GET /users/{userId}/groups/requested) - Read VRChat API: Get User Group Requests.
- `getUserInventoryItem` via `vrchat_read` (GET /user/{userId}/inventory/{inventoryItemId}) - Read VRChat API: Get User Inventory Item.
- `getUserNote` via `vrchat_read` (GET /userNotes/{userNoteId}) - Read VRChat API: Get User Note.
- `getUserNotes` via `vrchat_read` (GET /userNotes) - Read VRChat API: Get User Notes.
- `getUserPrints` via `vrchat_read` (GET /prints/user/{userId}) - Read VRChat API: Get Own Prints.
- `getUserRepresentedGroup` via `vrchat_read` (GET /users/{userId}/groups/represented) - Read VRChat API: Get user's current represented group.
- `getUserSubscriptionEligible` via `vrchat_read` (GET /users/{userId}/subscription/eligible) - Read VRChat API: Get User Subscription Eligibility.
- `getUserTiliaKyc` via `vrchat_read` (GET /user/{userId}/tilia/kyc) - Read VRChat API: Get User Tilia KYC.
- `getUserTutorialStatus` via `vrchat_read` (GET /users/{userId}/tutorial) - Read VRChat API: Get User Tutorial Status.
- `getWorldInstance` via `vrchat_read` (GET /worlds/{worldId}/{instanceId}) - Read VRChat API: Get World Instance.
- `getWorldMetadata` via `vrchat_read` (GET /worlds/{worldId}/metadata) - Read VRChat API: Get World Metadata.
- `getWorldPublishStatus` via `vrchat_read` (GET /worlds/{worldId}/publish) - Read VRChat API: Get World Publish Status.
- `getWorldRating` via `vrchat_read` (GET /worlds/{worldId}/rating) - Read VRChat API: Get World Rating.
- `listProps` via `vrchat_read` (GET /props) - Read VRChat API: List Props.
- `listStores` via `vrchat_read` (GET /economy/stores) - Read VRChat API: List Stores.
- `listUserProducts` via `vrchat_read` (GET /user/{userId}/products) - Read VRChat API: List User Products.
- `searchAvatars` via `vrchat_read` (GET /avatars) - Read VRChat API: Search Avatars.
- `searchGroupMembers` via `vrchat_read` (GET /groups/{groupId}/members/search) - Read VRChat API: Search Group Members.
- `searchGroupsStrict` via `vrchat_read` (GET /groups/strictsearch) - Read VRChat API: Search Groups Strictly.
- `searchUsers` via `vrchat_read` (GET /users) - Read VRChat API: Search All Users.
- `shareInventoryItemPedestal` via `vrchat_read` (GET /inventory/cloning/pedestal) - Read VRChat API: Share Inventory Item by Pedestal.
- `spawnInventoryItem` via `vrchat_read` (GET /inventory/spawn) - Read VRChat API: Spawn Inventory Item.

## Auto-generated write router (POST/PUT/PATCH operations)
Use `vrchat_write` with `operationId`, OpenAPI path/query/header/cookie values under `params`, and JSON payloads under `body`. Use `vrchat_operations` to discover operationIds and `vrchat_operation_details` for exact per-operation parameter and body schemas. Set `writes.allow = false` for read-only mode.
Generated write input schema:

```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "type": "object",
  "properties": {
    "operationId": {
      "type": "string",
      "minLength": 1,
      "description": "OpenAPI operationId."
    },
    "params": {
      "type": "object",
      "propertyNames": {
        "type": "string"
      },
      "additionalProperties": {},
      "description": "OpenAPI params."
    },
    "body": {
      "description": "OpenAPI request body."
    },
    "includeMeta": {
      "type": "boolean",
      "description": "Include URL/status/headers."
    },
    "options": {
      "type": "object",
      "properties": {
        "dryRun": {
          "type": "boolean",
          "description": "Preview request."
        },
        "rawResponse": {
          "type": "boolean",
          "description": "Return raw metadata."
        }
      },
      "additionalProperties": false,
      "description": "Write options."
    }
  },
  "required": [
    "operationId"
  ],
  "additionalProperties": false
}
```

Generated output uses a compact envelope; exact API response content is under `data` and optional metadata may be present when requested:

```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "type": "object",
  "properties": {
    "data": {
      "description": "VRChat API response data."
    }
  },
  "additionalProperties": {}
}
```

- `acceptFriendRequest` via `vrchat_write` (PUT /auth/user/notifications/{notificationId}/accept) - Write VRChat API: Accept Friend Request.
- `acknowledgeNotificationV2` via `vrchat_write` (POST /notifications/{notificationId}/see) - Write VRChat API: Acknowledge NotificationV2.
- `addGroupGalleryImage` via `vrchat_write` (POST /groups/{groupId}/galleries/{groupGalleryId}/images) - Write VRChat API: Add Group Gallery Image.
- `addTags` via `vrchat_write` (POST /users/{userId}/addTags) - Write VRChat API: Add User Tags.
- `banGroupMember` via `vrchat_write` (POST /groups/{groupId}/bans) - Write VRChat API: Ban Group Member.
- `blockGroup` via `vrchat_write` (POST /groups/{groupId}/block) - Write VRChat API: Block Group.
- `clearNotifications` via `vrchat_write` (PUT /auth/user/notifications/clear) - Write VRChat API: Clear All Notifications.
- `completeUserTutorial` via `vrchat_write` (POST /users/{userId}/tutorial) - Write VRChat API: Complete User Tutorial.
- `consumeOwnInventoryItem` via `vrchat_write` (PUT /inventory/{inventoryItemId}/consume) - Write VRChat API: Consume Own Inventory Item.
- `createFile` via `vrchat_write` (POST /file) - Write VRChat API: Create File.
- `createFileVersion` via `vrchat_write` (POST /file/{fileId}) - Write VRChat API: Create File Version.
- `createGlobalAvatarModeration` via `vrchat_write` (POST /auth/user/avatarmoderations) - Write VRChat API: Create Global Avatar Moderation.
- `createGroup` via `vrchat_write` (POST /groups) - Write VRChat API: Create Group.
- `createGroupGallery` via `vrchat_write` (POST /groups/{groupId}/galleries) - Write VRChat API: Create Group Gallery.
- `createProduct` via `vrchat_write` (POST /products) - Write VRChat API: Create Product.
- `createProductListingDirect` via `vrchat_write` (POST /listing) - Write VRChat API: Create Product Listing.
- `createProfileTheme` via `vrchat_write` (POST /profile/theme) - Write VRChat API: Create Profile Theme.
- `createProp` via `vrchat_write` (POST /props) - Write VRChat API: Create Prop.
- `declineGroupInvite` via `vrchat_write` (PUT /groups/{groupId}/invites) - Write VRChat API: Decline Invite from Group.
- `deleteNotification` via `vrchat_write` (PUT /auth/user/notifications/{notificationId}/hide) - Write VRChat API: Delete Notification.
- `enqueueImpostor` via `vrchat_write` (POST /avatars/{avatarId}/impostor/enqueue) - Write VRChat API: Enqueue Impostor generation.
- `equipOwnInventoryItem` via `vrchat_write` (PUT /inventory/{inventoryItemId}/equip) - Write VRChat API: Equip Own Inventory Item.
- `finishFileDataUpload` via `vrchat_write` (PUT /file/{fileId}/{versionId}/{fileType}/finish) - Write VRChat API: Finish FileData Upload.
- `initiateOrAcceptGroupTransfer` via `vrchat_write` (POST /groups/{groupId}/transfer) - Write VRChat API: Initiate or Accept Group Transfer.
- `joinGroup` via `vrchat_write` (POST /groups/{groupId}/join) - Write VRChat API: Join Group.
- `leaveGroup` via `vrchat_write` (POST /groups/{groupId}/leave) - Write VRChat API: Leave Group.
- `markNotificationAsRead` via `vrchat_write` (PUT /auth/user/notifications/{notificationId}/see) - Write VRChat API: Mark Notification As Read.
- `moderateUser` via `vrchat_write` (POST /auth/user/playermoderations) - Write VRChat API: Moderate User.
- `redeemReward` via `vrchat_write` (POST /reward/redeem) - Write VRChat API: Redeem Reward.
- `removeTags` via `vrchat_write` (POST /users/{userId}/removeTags) - Write VRChat API: Remove User Tags.
- `replyNotificationV2` via `vrchat_write` (POST /notifications/{notificationId}/reply) - Write VRChat API: Reply NotificationV2.
- `requestInvite` via `vrchat_write` (POST /requestInvite/{userId}) - Write VRChat API: Request Invite.
- `respondGroupJoinRequest` via `vrchat_write` (PUT /groups/{groupId}/requests/{userId}) - Write VRChat API: Respond Group Join request.
- `respondInvite` via `vrchat_write` (POST /invite/{notificationId}/response) - Write VRChat API: Respond Invite.
- `respondNotificationV2` via `vrchat_write` (POST /notifications/{notificationId}/respond) - Write VRChat API: Respond NotificationV2.
- `selectAvatar` via `vrchat_write` (PUT /avatars/{avatarId}/select) - Write VRChat API: Select Avatar.
- `selectFallbackAvatar` via `vrchat_write` (PUT /avatars/{avatarId}/selectFallback) - Write VRChat API: Select Fallback Avatar.
- `setGroupGalleryFileOrder` via `vrchat_write` (PUT /files/order) - Write VRChat API: Set Group Gallery File Order.
- `setWorldRating` via `vrchat_write` (PUT /worlds/{worldId}/rating) - Write VRChat API: Set World Rating.
- `shareInventoryItemDirect` via `vrchat_write` (POST /inventory/cloning/direct) - Write VRChat API: Share Inventory Item Direct.
- `startFileDataUpload` via `vrchat_write` (PUT /file/{fileId}/{versionId}/{fileType}/start) - Write VRChat API: Start FileData Upload.
- `submitJamContent` via `vrchat_write` (POST /jams/{jamId}/submissions) - Write VRChat API: Submit Jam Content.
- `submitModerationReport` via `vrchat_write` (POST /moderationReports) - Write VRChat API: Submit Moderation Report.
- `unmoderateUser` via `vrchat_write` (PUT /auth/user/unplayermoderate) - Write VRChat API: Unmoderate User.
- `updateAssetReviewNotes` via `vrchat_write` (PUT /assetReview/{assetReviewId}/notes) - Write VRChat API: Update Asset Review Notes.
- `updateBadge` via `vrchat_write` (PUT /users/{userId}/badges/{badgeId}) - Write VRChat API: Update User Badge.
- `updateFavoriteGroup` via `vrchat_write` (PUT /favorite/group/{favoriteGroupType}/{favoriteGroupName}/{userId}) - Write VRChat API: Update Favorite Group.
- `updateGroup` via `vrchat_write` (PUT /groups/{groupId}) - Write VRChat API: Update Group.
- `updateGroupGallery` via `vrchat_write` (PUT /groups/{groupId}/galleries/{groupGalleryId}) - Write VRChat API: Update Group Gallery.
- `updateGroupMember` via `vrchat_write` (PUT /groups/{groupId}/members/{userId}) - Write VRChat API: Update Group Member.
- `updateGroupRepresentation` via `vrchat_write` (PUT /groups/{groupId}/representation) - Write VRChat API: Update Group Representation.
- `updateInterestsAndPreferences` via `vrchat_write` (PUT /auth/user/interestsAndPreferences) - Write VRChat API: Update Interests and Preferences.
- `updateInviteMessage` via `vrchat_write` (PUT /message/{userId}/{messageType}/{slot}) - Write VRChat API: Update Invite Message.
- `updateOwnInventoryItem` via `vrchat_write` (PUT /inventory/{inventoryItemId}) - Write VRChat API: Update Own Inventory Item.
- `updateProduct` via `vrchat_write` (PUT /products/{productId}) - Write VRChat API: Update Product.
- `updateProductListingDirect` via `vrchat_write` (PUT /listing/{productId}) - Write VRChat API: Update Product Listing.
- `updateProfileTheme` via `vrchat_write` (PUT /profile/theme/{themeId}) - Write VRChat API: Update Profile Theme.
- `updateProp` via `vrchat_write` (PUT /props/{propId}) - Write VRChat API: Update Prop.
- `updateUserClientConfig` via `vrchat_write` (PUT /users/{userId}/clientConfig) - Write VRChat API: Update User Client Config.
- `updateUserNote` via `vrchat_write` (POST /userNotes) - Write VRChat API: Update User Note.

## Auto-generated delete router (DELETE operations)
Use `vrchat_delete` with `operationId`, OpenAPI path/query/header/cookie values under `params`, and optional JSON payloads under `body`. This router is annotated destructive. Use `vrchat_operations` to discover operationIds and `vrchat_operation_details` for exact per-operation schemas.
Generated delete input schema:

```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "type": "object",
  "properties": {
    "operationId": {
      "type": "string",
      "minLength": 1,
      "description": "OpenAPI operationId."
    },
    "params": {
      "type": "object",
      "propertyNames": {
        "type": "string"
      },
      "additionalProperties": {},
      "description": "OpenAPI params."
    },
    "body": {
      "description": "OpenAPI request body."
    },
    "includeMeta": {
      "type": "boolean",
      "description": "Include URL/status/headers."
    },
    "options": {
      "type": "object",
      "properties": {
        "dryRun": {
          "type": "boolean",
          "description": "Preview request."
        },
        "rawResponse": {
          "type": "boolean",
          "description": "Return raw metadata."
        }
      },
      "additionalProperties": false,
      "description": "Write options."
    }
  },
  "required": [
    "operationId"
  ],
  "additionalProperties": false
}
```

Generated output uses a compact envelope; exact API response content is under `data` and optional metadata may be present when requested:

```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "type": "object",
  "properties": {
    "data": {
      "description": "VRChat API response data."
    }
  },
  "additionalProperties": {}
}
```

- `cancelGroupRequest` via `vrchat_delete` (DELETE /groups/{groupId}/requests) - Write VRChat API: Cancel Group Join Request.
- `cancelGroupTransfer` via `vrchat_delete` (DELETE /groups/{groupId}/transfer) - Write VRChat API: Cancel Group Transfer.
- `clearAllPlayerModerations` via `vrchat_delete` (DELETE /auth/user/playermoderations) - Write VRChat API: Clear All Player Moderations.
- `clearFavoriteGroup` via `vrchat_delete` (DELETE /favorite/group/{favoriteGroupType}/{favoriteGroupName}/{userId}) - Write VRChat API: Clear Favorite Group.
- `clearUserTutorials` via `vrchat_delete` (DELETE /users/{userId}/tutorial) - Write VRChat API: Clear User Tutorials.
- `closeInstance` via `vrchat_delete` (DELETE /instances/{worldId}:{instanceId}) - Write VRChat API: Close Instance.
- `deleteAllNotificationV2s` via `vrchat_delete` (DELETE /notifications) - Write VRChat API: Delete All NotificationV2s.
- `deleteFile` via `vrchat_delete` (DELETE /file/{fileId}) - Write VRChat API: Delete File.
- `deleteFileVersion` via `vrchat_delete` (DELETE /file/{fileId}/{versionId}) - Write VRChat API: Delete File Version.
- `deleteFriendRequest` via `vrchat_delete` (DELETE /user/{userId}/friendRequest) - Write VRChat API: Delete Friend Request.
- `deleteGlobalAvatarModeration` via `vrchat_delete` (DELETE /auth/user/avatarmoderations) - Write VRChat API: Delete Global Avatar Moderation.
- `deleteGroup` via `vrchat_delete` (DELETE /groups/{groupId}) - Write VRChat API: Delete Group.
- `deleteGroupGallery` via `vrchat_delete` (DELETE /groups/{groupId}/galleries/{groupGalleryId}) - Write VRChat API: Delete Group Gallery.
- `deleteGroupGalleryImage` via `vrchat_delete` (DELETE /groups/{groupId}/galleries/{groupGalleryId}/images/{groupGalleryImageId}) - Write VRChat API: Delete Group Gallery Image.
- `deleteGroupInvite` via `vrchat_delete` (DELETE /groups/{groupId}/invites/{userId}) - Write VRChat API: Delete User Invite.
- `deleteGroupNameplateImage` via `vrchat_delete` (DELETE /groups/{groupId}/nameplate/image) - Write VRChat API: Delete Group Nameplate Image.
- `deleteImpostor` via `vrchat_delete` (DELETE /avatars/{avatarId}/impostor) - Write VRChat API: Delete generated Impostor.
- `deleteJamSubmission` via `vrchat_delete` (DELETE /jams/{jamId}/submissions/{jamSubmissionId}) - Write VRChat API: Delete Jam Submission.
- `deleteModerationReport` via `vrchat_delete` (DELETE /moderationReports/{moderationReportId}) - Write VRChat API: Delete Moderation Report.
- `deleteNotificationV2` via `vrchat_delete` (DELETE /notifications/{notificationId}) - Write VRChat API: Delete NotificationV2.
- `deleteOwnInventoryItem` via `vrchat_delete` (DELETE /inventory/{inventoryItemId}) - Write VRChat API: Delete Own Inventory Item.
- `deletePrint` via `vrchat_delete` (DELETE /prints/{printId}) - Write VRChat API: Delete Print.
- `deleteProduct` via `vrchat_delete` (DELETE /products/{productId}) - Write VRChat API: Delete Product.
- `deleteProductListingDirect` via `vrchat_delete` (DELETE /listing/{productId}) - Write VRChat API: Delete Product Listing.
- `deleteProfileTheme` via `vrchat_delete` (DELETE /profile/theme/{themeId}) - Write VRChat API: Delete Profile Theme.
- `deleteProp` via `vrchat_delete` (DELETE /props/{propId}) - Write VRChat API: Delete Prop.
- `deleteUserPersistence` via `vrchat_delete` (DELETE /users/{userId}/{worldId}/persist) - Write VRChat API: Delete User Persistence.
- `deleteWorldRating` via `vrchat_delete` (DELETE /worlds/{worldId}/rating) - Write VRChat API: Delete World Rating.
- `kickGroupMember` via `vrchat_delete` (DELETE /groups/{groupId}/members/{userId}) - Write VRChat API: Kick Group Member.
- `resetInviteMessage` via `vrchat_delete` (DELETE /message/{userId}/{messageType}/{slot}) - Write VRChat API: Reset Invite Message.
- `unbanGroupMember` via `vrchat_delete` (DELETE /groups/{groupId}/bans/{userId}) - Write VRChat API: Unban Group Member.
- `unequipOwnInventorySlot` via `vrchat_delete` (DELETE /inventory/{inventoryItemId}/equip) - Write VRChat API: Unequip Own Inventory Slot.
- `unfriend` via `vrchat_delete` (DELETE /auth/user/friends/{userId}) - Write VRChat API: Unfriend.
