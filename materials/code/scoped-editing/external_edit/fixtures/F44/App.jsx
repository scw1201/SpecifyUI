import React from "react";
// external_edit/fixtures/F44/upstream/App.js
import { useState as useState2 } from "react";

// external_edit/fixtures/F44/upstream/ContactList.js
function ContactList({
  contacts,
  selectedId,
  onSelect
}) {
  return <section data-spec="contact-list">
      <ul>
        {contacts.map(
    (contact) => <li key={contact.id}>
            <button onClick={() => {
      onSelect(contact.id);
    }}>
              {contact.id === selectedId ? <b>{contact.name}</b> : contact.name}
            </button>
          </li>
  )}
      </ul>
    </section>;
}

// external_edit/fixtures/F44/upstream/EditContact.js
import { useState } from "react";
function EditContact({ initialData, onSave }) {
  const [name, setName] = useState(initialData.name);
  const [email, setEmail] = useState(initialData.email);
  return <section data-spec="contact-editor">
      <label data-spec="name-field">
        Name:{" "}
        <input
    type="text"
    value={name}
    onChange={(e) => setName(e.target.value)}
  />
      </label>
      <label data-spec="email-field">
        Email:{" "}
        <input
    type="email"
    value={email}
    onChange={(e) => setEmail(e.target.value)}
  />
      </label>
      <button data-spec="save-contact" onClick={() => {
    const updatedData = {
      id: initialData.id,
      name,
      email
    };
    onSave(updatedData);
  }}>
        Save
      </button>
      <button data-spec="reset-contact" onClick={() => {
    setName(initialData.name);
    setEmail(initialData.email);
  }}>
        Reset
      </button>
    </section>;
}

// external_edit/fixtures/F44/upstream/App.js
function ContactManager() {
  const [
    contacts,
    setContacts
  ] = useState2(initialContacts);
  const [
    selectedId,
    setSelectedId
  ] = useState2(0);
  const selectedContact = contacts.find(
    (c) => c.id === selectedId
  );
  function handleSave(updatedData) {
    const nextContacts = contacts.map((c) => {
      if (c.id === updatedData.id) {
        return updatedData;
      } else {
        return c;
      }
    });
    setContacts(nextContacts);
  }
  return <div data-spec="contacts-workbench">
      <ContactList
    contacts={contacts}
    selectedId={selectedId}
    onSelect={(id) => setSelectedId(id)}
  />
      <hr data-spec="contact-divider" />
      <EditContact
    key={selectedId}
    initialData={selectedContact}
    onSave={handleSave}
  />
    </div>;
}
var initialContacts = [
  { id: 0, name: "Taylor", email: "taylor@mail.com" },
  { id: 1, name: "Alice", email: "alice@mail.com" },
  { id: 2, name: "Bob", email: "bob@mail.com" }
];
export {
  ContactManager as default
};
