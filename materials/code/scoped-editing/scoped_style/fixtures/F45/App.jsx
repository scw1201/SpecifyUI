import React7 from "react";
import { createStore } from "redux";
import { Provider } from "react-redux";
import React6 from "react";
import React2 from "react";
import { connect } from "react-redux";
import React from "react";
import PropTypes from "prop-types";
import React3 from "react";
import { connect as connect2 } from "react-redux";
import { connect as connect3 } from "react-redux";
import React5 from "react";
import PropTypes3 from "prop-types";
import React4 from "react";
import PropTypes2 from "prop-types";
import { combineReducers } from "redux";
// prepared-source/F45/Fixture.jsx




// prepared-source/F45/components/App.js


// prepared-source/F45/components/Footer.js


// prepared-source/F45/containers/FilterLink.js


// prepared-source/F45/actions/index.js
var nextTodoId = 0;
var addTodo = (text) => ({
  type: "ADD_TODO",
  id: nextTodoId++,
  text
});
var setVisibilityFilter = (filter) => ({
  type: "SET_VISIBILITY_FILTER",
  filter
});
var toggleTodo = (id) => ({
  type: "TOGGLE_TODO",
  id
});
var VisibilityFilters = {
  SHOW_ALL: "SHOW_ALL",
  SHOW_COMPLETED: "SHOW_COMPLETED",
  SHOW_ACTIVE: "SHOW_ACTIVE"
};

// prepared-source/F45/components/Link.js


var Link = ({ active, children, onClick }) => <button
  onClick={onClick}
  disabled={active}
  style={{
    marginLeft: "4px"
  }}
>
    {children}
  </button>;
Link.propTypes = {
  active: PropTypes.bool.isRequired,
  children: PropTypes.node.isRequired,
  onClick: PropTypes.func.isRequired
};
var Link_default = Link;

// prepared-source/F45/containers/FilterLink.js
var mapStateToProps = (state, ownProps) => ({
  active: ownProps.filter === state.visibilityFilter
});
var mapDispatchToProps = (dispatch, ownProps) => ({
  onClick: () => dispatch(setVisibilityFilter(ownProps.filter))
});
var FilterLink_default = connect(mapStateToProps, mapDispatchToProps)(Link_default);

// prepared-source/F45/components/Footer.js
var Footer = () => <div data-spec="todos-filters">
    <span>Show: </span>
    <FilterLink_default filter={VisibilityFilters.SHOW_ALL}>All</FilterLink_default>
    <FilterLink_default filter={VisibilityFilters.SHOW_ACTIVE}>Active</FilterLink_default>
    <FilterLink_default filter={VisibilityFilters.SHOW_COMPLETED}>Completed</FilterLink_default>
  </div>;
var Footer_default = Footer;

// prepared-source/F45/containers/AddTodo.js


var AddTodo = ({ dispatch }) => {
  let input;
  return <div data-spec="todos-create">
      <form
    data-spec="todos-form"
    onSubmit={(e) => {
      e.preventDefault();
      if (!input.value.trim()) {
        return;
      }
      dispatch(addTodo(input.value));
      input.value = "";
    }}
  >
        <input data-spec="todos-input" ref={(node) => input = node} />
        <button data-spec="todos-submit" type="submit">Add Todo</button>
      </form>
    </div>;
};
var AddTodo_default = connect2()(AddTodo);

// prepared-source/F45/containers/VisibleTodoList.js


// prepared-source/F45/components/TodoList.js



// prepared-source/F45/components/Todo.js


var Todo = ({ onClick, completed, text }) => <li
  onClick={onClick}
  style={{
    textDecoration: completed ? "line-through" : "none"
  }}
>
    {text}
  </li>;
Todo.propTypes = {
  onClick: PropTypes2.func.isRequired,
  completed: PropTypes2.bool.isRequired,
  text: PropTypes2.string.isRequired
};
var Todo_default = Todo;

// prepared-source/F45/components/TodoList.js
var TodoList = ({ todos: todos2, toggleTodo: toggleTodo2 }) => <ul data-spec="todos-list">
    {todos2.map((todo) => <Todo_default key={todo.id} {...todo} onClick={() => toggleTodo2(todo.id)} />)}
  </ul>;
TodoList.propTypes = {
  todos: PropTypes3.arrayOf(
    PropTypes3.shape({
      id: PropTypes3.number.isRequired,
      completed: PropTypes3.bool.isRequired,
      text: PropTypes3.string.isRequired
    }).isRequired
  ).isRequired,
  toggleTodo: PropTypes3.func.isRequired
};
var TodoList_default = TodoList;

// prepared-source/F45/containers/VisibleTodoList.js
var getVisibleTodos = (todos2, filter) => {
  switch (filter) {
    case VisibilityFilters.SHOW_ALL:
      return todos2;
    case VisibilityFilters.SHOW_COMPLETED:
      return todos2.filter((t) => t.completed);
    case VisibilityFilters.SHOW_ACTIVE:
      return todos2.filter((t) => !t.completed);
    default:
      throw new Error("Unknown filter: " + filter);
  }
};
var mapStateToProps2 = (state) => ({
  todos: getVisibleTodos(state.todos, state.visibilityFilter)
});
var mapDispatchToProps2 = (dispatch) => ({
  toggleTodo: (id) => dispatch(toggleTodo(id))
});
var VisibleTodoList_default = connect3(mapStateToProps2, mapDispatchToProps2)(TodoList_default);

// prepared-source/F45/components/App.js
var App = () => <div>
    <AddTodo_default />
    <VisibleTodoList_default />
    <Footer_default />
  </div>;
var App_default = App;

// prepared-source/F45/reducers/index.js


// prepared-source/F45/reducers/todos.js
var todos = (state = [], action) => {
  switch (action.type) {
    case "ADD_TODO":
      return [
        ...state,
        {
          id: action.id,
          text: action.text,
          completed: false
        }
      ];
    case "TOGGLE_TODO":
      return state.map(
        (todo) => todo.id === action.id ? { ...todo, completed: !todo.completed } : todo
      );
    default:
      return state;
  }
};
var todos_default = todos;

// prepared-source/F45/reducers/visibilityFilter.js
var visibilityFilter = (state = VisibilityFilters.SHOW_ALL, action) => {
  switch (action.type) {
    case "SET_VISIBILITY_FILTER":
      return action.filter;
    default:
      return state;
  }
};
var visibilityFilter_default = visibilityFilter;

// prepared-source/F45/reducers/index.js
var reducers_default = combineReducers({
  todos: todos_default,
  visibilityFilter: visibilityFilter_default
});

// prepared-source/F45/Fixture.jsx
function Fixture() {
  const [store] = React7.useState(() => {
    const value = createStore(reducers_default);
    for (const text of ["Review notes", "Send an update", "Check the calendar"]) value.dispatch(addTodo(text));
    return value;
  });
  return <Provider store={store}><App_default /></Provider>;
}
export {
  Fixture as default
};
