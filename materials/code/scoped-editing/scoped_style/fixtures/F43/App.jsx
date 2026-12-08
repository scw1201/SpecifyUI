import React from "react";
// external_edit/fixtures/F43/upstream/App.js
import { useState } from "react";
function Form() {
  const [answer, setAnswer] = useState("");
  const [error, setError] = useState(null);
  const [status, setStatus] = useState("typing");
  if (status === "success") {
    return <h1>That's right!</h1>;
  }
  async function handleSubmit(e) {
    e.preventDefault();
    setStatus("submitting");
    try {
      await submitForm(answer);
      setStatus("success");
    } catch (err) {
      setStatus("typing");
      setError(err);
    }
  }
  function handleTextareaChange(e) {
    setAnswer(e.target.value);
  }
  return <>
      <section data-spec="quiz-intro"><h2 data-spec="quiz-heading">City quiz</h2>
      <p>
        In which city is there a billboard that turns air into drinkable water?
      </p></section>
      <form data-spec="quiz-form" onSubmit={handleSubmit}>
        <textarea data-spec="quiz-answer"
    value={answer}
    onChange={handleTextareaChange}
    disabled={status === "submitting"}
  />
        <br />
        <button data-spec="quiz-submit" disabled={answer.length === 0 || status === "submitting"}>
          Submit
        </button>
        {error !== null && <p className="Error">
            {error.message}
          </p>}
      </form>
    </>;
}
function submitForm(answer) {
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      let shouldError = answer.toLowerCase() !== "lima";
      if (shouldError) {
        reject(new Error("Good guess but a wrong answer. Try again!"));
      } else {
        resolve();
      }
    }, 1500);
  });
}
export {
  Form as default
};
