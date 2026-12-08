import React from "react";
// external_edit/fixtures/F39/upstream/App.js
import { useState } from "react";

// external_edit/fixtures/F39/upstream/data.js
var letters = [{
  id: 0,
  subject: "Ready for adventure?",
  isStarred: true
}, {
  id: 1,
  subject: "Time to check in!",
  isStarred: false
}, {
  id: 2,
  subject: "Festival Begins in Just SEVEN Days!",
  isStarred: false
}];

// external_edit/fixtures/F39/upstream/Letter.js
function Letter({
  letter,
  onToggle,
  isSelected
}) {
  return <li className={isSelected ? "selected" : ""}>
      <label>
        <input
    type="checkbox"
    checked={isSelected}
    onChange={() => {
      onToggle(letter.id);
    }}
  />
        {letter.subject}
      </label>
    </li>;
}

// external_edit/fixtures/F39/upstream/App.js
function MailClient() {
  const [selectedIds, setSelectedIds] = useState([]);
  const selectedCount = selectedIds.length;
  function handleToggle(toggledId) {
    if (selectedIds.includes(toggledId)) {
      setSelectedIds(selectedIds.filter(
        (id) => id !== toggledId
      ));
    } else {
      setSelectedIds([
        ...selectedIds,
        toggledId
      ]);
    }
  }
  return <>
      <h2 data-spec="inbox-heading">Inbox</h2>
      <ul data-spec="inbox-list">
        {letters.map((letter) => <Letter
    key={letter.id}
    letter={letter}
    isSelected={selectedIds.includes(letter.id)}
    onToggle={handleToggle}
  />)}
        <hr data-spec="inbox-divider" />
        <p data-spec="selected-status">
          <b>
            You selected {selectedCount} letters
          </b>
        </p>
      </ul>
    </>;
}
export {
  MailClient as default
};
