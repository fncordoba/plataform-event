---
to: packages/event-contracts/contracts/<%= fqname.split('@')[0].split('/')[0] %>/<%= fqname.split('@')[0].split('/')[1] %>/<%= fqname.split('@')[1] %>/schema.json
---
{
  "$schema": "http://json-schema.org/draft-07/schema#",
  "$id": "corp.ar.<%= fqname.split('@')[0].replace('/', '.') %>.v<%= fqname.split('@')[1].split('.')[0] %>",
  "title": "<%= fqname.split('@')[0].split('/')[1].replace('_',' ') %>",
  "type": "object",
  "additionalProperties": false,
  "properties": {}
}

