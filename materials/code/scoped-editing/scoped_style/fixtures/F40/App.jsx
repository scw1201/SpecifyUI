import React from "react";
// external_edit/fixtures/F40/upstream/App.js
import { useState } from "react";
var initialList = [
  { id: 0, title: "Big Bellies", seen: false },
  { id: 1, title: "Lunar Landscape", seen: false },
  { id: 2, title: "Terracotta Army", seen: true }
];
function BucketList() {
  const [myList, setMyList] = useState(initialList);
  const [yourList, setYourList] = useState(
    initialList
  );
  function handleToggleMyList(artworkId, nextSeen) {
    setMyList(myList.map((artwork) => {
      if (artwork.id === artworkId) {
        return { ...artwork, seen: nextSeen };
      } else {
        return artwork;
      }
    }));
  }
  function handleToggleYourList(artworkId, nextSeen) {
    setYourList(yourList.map((artwork) => {
      if (artwork.id === artworkId) {
        return { ...artwork, seen: nextSeen };
      } else {
        return artwork;
      }
    }));
  }
  return <>
      <h1 data-spec="art-heading">Art Bucket List</h1>
      <section data-spec="my-art"><h2 data-spec="my-art-heading">My list of art to see:</h2>
      <ItemList
    scopeId="my-art-list"
    artworks={myList}
    onToggle={handleToggleMyList}
  />
      </section><section data-spec="your-art"><h2 data-spec="your-art-heading">Your list of art to see:</h2>
      <ItemList
    scopeId="your-art-list"
    artworks={yourList}
    onToggle={handleToggleYourList}
  /></section>
    </>;
}
function ItemList({ artworks, onToggle, scopeId }) {
  return <ul data-spec={scopeId}>
      {artworks.map((artwork) => <li key={artwork.id}>
          <label>
            <input
    type="checkbox"
    checked={artwork.seen}
    onChange={(e) => {
      onToggle(
        artwork.id,
        e.target.checked
      );
    }}
  />
            {artwork.title}
          </label>
        </li>)}
    </ul>;
}
export {
  BucketList as default
};
