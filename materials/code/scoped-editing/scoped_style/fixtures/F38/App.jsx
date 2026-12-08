import React from "react";
// external_edit/fixtures/F38/upstream/App.js
import { useState as useState2 } from "react";

// external_edit/fixtures/F38/upstream/Chat.js
import { useState } from "react";
function Chat({ contact }) {
  const [text, setText] = useState("");
  return <section className="chat" data-spec="compose-panel">
      <textarea data-spec="message-field"
    value={text}
    placeholder={"Chat to " + contact.name}
    onChange={(e) => setText(e.target.value)}
  />
      <br />
      <button data-spec="send-action">Send to {contact.email}</button>
    </section>;
}

// external_edit/fixtures/F38/upstream/ContactList.js
function ContactList({
  selectedContact,
  contacts: contacts2,
  onSelect
}) {
  return <section className="contact-list" data-spec="contacts-panel">
      <ul>
        {contacts2.map(
    (contact) => <li key={contact.id}>
            <button onClick={() => {
      onSelect(contact);
    }}>
              {contact.name}
            </button>
          </li>
  )}
      </ul>
    </section>;
}

// external_edit/fixtures/F38/upstream/App.js
function Messenger() {
  const [to, setTo] = useState2(contacts[0]);
  return <div data-spec="chat-workbench" style={{display: "flow-root"}}>
      <ContactList
    contacts={contacts}
    selectedContact={to}
    onSelect={(contact) => setTo(contact)}
  />
      <Chat key={to.id} contact={to} />
    </div>;
}
var contacts = [
  { id: 0, name: "Taylor", email: "taylor@mail.com" },
  { id: 1, name: "Alice", email: "alice@mail.com" },
  { id: 2, name: "Bob", email: "bob@mail.com" }
];
export {
  Messenger as default
};
