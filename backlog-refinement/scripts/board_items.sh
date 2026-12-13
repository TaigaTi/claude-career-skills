#!/usr/bin/env bash
# List the issues in one column of a repo's GitHub project board (Projects v2).
#
# Usage: board_items.sh <owner/repo> [column] [author|@all] [project-number]
#   column          Status value to match, case-insensitive (default: Backlog)
#   author          GitHub login to filter on; @me (default) = the gh user; @all = everyone
#   project-number  which board, if the repo has several (default: the repo's first)
#
# Prints one tab-separated line per open issue:
#   number  author  created  labels  title  project-item-id
# and, on stderr, the project and column it read plus the column's option ids
# (needed to move an item; see the skill's "Acting on the verdicts").
set -euo pipefail

repo=${1:?usage: board_items.sh <owner/repo> [column] [author|@all] [project-number]}
column=${2:-Backlog}
author=${3:-@me}
owner=${repo%/*}; name=${repo#*/}

if [[ $author == @me ]]; then author=$(gh api user --jq .login); fi

projects=$(gh api graphql -f query="{repository(owner:\"$owner\",name:\"$name\"){projectsV2(first:20){nodes{id number title}}}}" \
  --jq '.data.repository.projectsV2.nodes')
if [[ -n ${4:-} ]]; then
  project=$(jq -c --argjson n "$4" '.[] | select(.number==$n)' <<<"$projects")
else
  project=$(jq -c '.[0]' <<<"$projects")
fi
[[ -n $project && $project != null ]] || { echo "No project board found for $repo" >&2; exit 1; }
pid=$(jq -r .id <<<"$project")

gh api graphql -f query="{node(id:\"$pid\"){... on ProjectV2{field(name:\"Status\"){... on ProjectV2SingleSelectField{id options{id name}}}}}}" \
  --jq '"status field " + .data.node.field.id + "\n" + ([.data.node.field.options[] | "  " + .name + " = " + .id] | join("\n"))' >&2
echo "project $(jq -r '"#\(.number) \(.title) (\(.id))"' <<<"$project"); column: $column; author: $author" >&2

# GraphQL variables must remain literal for the API.
# shellcheck disable=SC2016
gh api graphql --paginate -f pid="$pid" -f query='
query($pid:ID!, $endCursor:String){ node(id:$pid){ ... on ProjectV2 { items(first:100, after:$endCursor){
  pageInfo{hasNextPage endCursor}
  nodes{ id fieldValueByName(name:"Status"){ ... on ProjectV2ItemFieldSingleSelectValue{name} }
    content{ ... on Issue{ number title state createdAt author{login} labels(first:20){nodes{name}} repository{nameWithOwner} } } } } } } }' \
  | jq -r --arg column "$column" --arg author "$author" --arg repo "$repo" '
    .data.node.items.nodes[]
    | select((.fieldValueByName.name // "" | ascii_downcase) == ($column | ascii_downcase))
    | select(.content.state == "OPEN" and ((.content.repository.nameWithOwner // "") | ascii_downcase) == ($repo | ascii_downcase))
    | select($author == "@all" or ((.content.author.login // "") | ascii_downcase) == ($author | ascii_downcase))
    | [.content.number, .content.author.login, .content.createdAt[0:10],
       ([.content.labels.nodes[].name] | join(",")), .content.title, .id] | @tsv
  '
