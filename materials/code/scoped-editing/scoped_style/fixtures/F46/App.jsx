import React8 from "react";
import { createStore, applyMiddleware } from "redux";
import { Provider } from "react-redux";
import { thunk } from "redux-thunk";
import React7 from "react";
import React4 from "react";
import PropTypes4 from "prop-types";
import { connect } from "react-redux";
import { combineReducers } from "redux";
import React2 from "react";
import PropTypes2 from "prop-types";
import React from "react";
import PropTypes from "prop-types";
import React3 from "react";
import PropTypes3 from "prop-types";
import React6 from "react";
import PropTypes6 from "prop-types";
import { connect as connect2 } from "react-redux";
import { combineReducers as combineReducers2 } from "redux";
import React5 from "react";
import PropTypes5 from "prop-types";
// prepared-source/F46/Fixture.jsx





// prepared-source/F46/containers/App.js


// prepared-source/F46/containers/ProductsContainer.js




// prepared-source/F46/api/products.json
var products_default = [
  { id: 1, title: "iPad 4 Mini", price: 500.01, inventory: 2 },
  { id: 2, title: "H&M T-Shirt White", price: 10.99, inventory: 10 },
  { id: 3, title: "Charli XCX - Sucker CD", price: 19.99, inventory: 5 }
];

// prepared-source/F46/api/shop.js
var TIMEOUT = 100;
var shop_default = {
  getProducts: (cb, timeout) => setTimeout(() => cb(products_default), timeout || TIMEOUT),
  buyProducts: (payload, cb, timeout) => setTimeout(() => cb(), timeout || TIMEOUT)
};

// prepared-source/F46/constants/ActionTypes.js
var ADD_TO_CART = "ADD_TO_CART";
var CHECKOUT_REQUEST = "CHECKOUT_REQUEST";
var CHECKOUT_SUCCESS = "CHECKOUT_SUCCESS";
var CHECKOUT_FAILURE = "CHECKOUT_FAILURE";
var RECEIVE_PRODUCTS = "RECEIVE_PRODUCTS";

// prepared-source/F46/actions/index.js
var receiveProducts = (products2) => ({
  type: RECEIVE_PRODUCTS,
  products: products2
});
var getAllProducts = () => (dispatch) => {
  shop_default.getProducts((products2) => {
    dispatch(receiveProducts(products2));
  });
};
var addToCartUnsafe = (productId) => ({
  type: ADD_TO_CART,
  productId
});
var addToCart = (productId) => (dispatch, getState) => {
  if (getState().products.byId[productId].inventory > 0) {
    dispatch(addToCartUnsafe(productId));
  }
};
var checkout = (products2) => (dispatch, getState) => {
  const { cart: cart2 } = getState();
  dispatch({
    type: CHECKOUT_REQUEST
  });
  shop_default.buyProducts(products2, () => {
    dispatch({
      type: CHECKOUT_SUCCESS,
      cart: cart2
    });
  });
};

// prepared-source/F46/reducers/products.js

var products = (state, action) => {
  switch (action.type) {
    case ADD_TO_CART:
      return {
        ...state,
        inventory: state.inventory - 1
      };
    default:
      return state;
  }
};
var byId = (state = {}, action) => {
  switch (action.type) {
    case RECEIVE_PRODUCTS:
      return {
        ...state,
        ...action.products.reduce((obj, product) => {
          obj[product.id] = product;
          return obj;
        }, {})
      };
    default:
      const { productId } = action;
      if (productId) {
        return {
          ...state,
          [productId]: products(state[productId], action)
        };
      }
      return state;
  }
};
var visibleIds = (state = [], action) => {
  switch (action.type) {
    case RECEIVE_PRODUCTS:
      return action.products.map((product) => product.id);
    default:
      return state;
  }
};
var products_default2 = combineReducers({
  byId,
  visibleIds
});
var getProduct = (state, id) => state.byId[id];
var getVisibleProducts = (state) => state.visibleIds.map((id) => getProduct(state, id));

// prepared-source/F46/components/ProductItem.js



// prepared-source/F46/components/Product.js


var Product = ({ price, quantity, title }) => <div>
    {title} - &#36;{price}
    {quantity ? ` x ${quantity}` : null}
  </div>;
Product.propTypes = {
  price: PropTypes.number,
  quantity: PropTypes.number,
  title: PropTypes.string
};
var Product_default = Product;

// prepared-source/F46/components/ProductItem.js
var ProductItem = ({ product, onAddToCartClicked }) => <div style={{ marginBottom: 20 }}>
    <Product_default
  title={product.title}
  price={product.price}
  quantity={product.inventory}
/>
    <button
  onClick={onAddToCartClicked}
  disabled={product.inventory > 0 ? "" : "disabled"}
>
      {product.inventory > 0 ? "Add to cart" : "Sold Out"}
    </button>
  </div>;
ProductItem.propTypes = {
  product: PropTypes2.shape({
    title: PropTypes2.string.isRequired,
    price: PropTypes2.number.isRequired,
    inventory: PropTypes2.number.isRequired
  }).isRequired,
  onAddToCartClicked: PropTypes2.func.isRequired
};
var ProductItem_default = ProductItem;

// prepared-source/F46/components/ProductsList.js


var ProductsList = ({ title, children }) => <div data-spec="shop-products">
    <h3 data-spec="shop-products-heading">{title}</h3>
    <div data-spec="shop-inventory">{children}</div>
  </div>;
ProductsList.propTypes = {
  children: PropTypes3.node,
  title: PropTypes3.string.isRequired
};
var ProductsList_default = ProductsList;

// prepared-source/F46/containers/ProductsContainer.js
var ProductsContainer = ({ products: products2, addToCart: addToCart2 }) => <ProductsList_default title="Products">
    {products2.map((product) => <ProductItem_default
  key={product.id}
  product={product}
  onAddToCartClicked={() => addToCart2(product.id)}
/>)}
  </ProductsList_default>;
ProductsContainer.propTypes = {
  products: PropTypes4.arrayOf(
    PropTypes4.shape({
      id: PropTypes4.number.isRequired,
      title: PropTypes4.string.isRequired,
      price: PropTypes4.number.isRequired,
      inventory: PropTypes4.number.isRequired
    })
  ).isRequired,
  addToCart: PropTypes4.func.isRequired
};
var mapStateToProps = (state) => ({
  products: getVisibleProducts(state.products)
});
var ProductsContainer_default = connect(mapStateToProps, { addToCart })(ProductsContainer);

// prepared-source/F46/containers/CartContainer.js




// prepared-source/F46/reducers/index.js


// prepared-source/F46/reducers/cart.js
var initialState = {
  addedIds: [],
  quantityById: {}
};
var addedIds = (state = initialState.addedIds, action) => {
  switch (action.type) {
    case ADD_TO_CART:
      if (state.indexOf(action.productId) !== -1) {
        return state;
      }
      return [...state, action.productId];
    default:
      return state;
  }
};
var quantityById = (state = initialState.quantityById, action) => {
  switch (action.type) {
    case ADD_TO_CART:
      const { productId } = action;
      return { ...state, [productId]: (state[productId] || 0) + 1 };
    default:
      return state;
  }
};
var getQuantity = (state, productId) => state.quantityById[productId] || 0;
var getAddedIds = (state) => state.addedIds;
var cart = (state = initialState, action) => {
  switch (action.type) {
    case CHECKOUT_REQUEST:
      return initialState;
    case CHECKOUT_FAILURE:
      return action.cart;
    default:
      return {
        addedIds: addedIds(state.addedIds, action),
        quantityById: quantityById(state.quantityById, action)
      };
  }
};
var cart_default = cart;

// prepared-source/F46/reducers/index.js
var reducers_default = combineReducers2({
  cart: cart_default,
  products: products_default2
});
var getAddedIds2 = (state) => getAddedIds(state.cart);
var getQuantity2 = (state, id) => getQuantity(state.cart, id);
var getProduct2 = (state, id) => getProduct(state.products, id);
var getTotal = (state) => getAddedIds2(state).reduce(
  (total, id) => total + getProduct2(state, id).price * getQuantity2(state, id),
  0
).toFixed(2);
var getCartProducts = (state) => getAddedIds2(state).map((id) => ({
  ...getProduct2(state, id),
  quantity: getQuantity2(state, id)
}));

// prepared-source/F46/components/Cart.js


var Cart = ({ products: products2, total, onCheckoutClicked }) => {
  const hasProducts = products2.length > 0;
  const nodes = hasProducts ? products2.map((product) => <Product_default
    title={product.title}
    price={product.price}
    quantity={product.quantity}
    key={product.id}
  />) : <em>Please add some products to cart.</em>;
  return <div data-spec="shop-cart">
      <h3 data-spec="shop-cart-heading">Your Cart</h3>
      <div data-spec="shop-cart-items">{nodes}</div>
      <p data-spec="shop-total">Total: &#36;{total}</p>
      <button
    data-spec="shop-checkout"
    onClick={onCheckoutClicked}
    disabled={hasProducts ? "" : "disabled"}
  >
        Checkout
      </button>
    </div>;
};
Cart.propTypes = {
  products: PropTypes5.array,
  total: PropTypes5.string,
  onCheckoutClicked: PropTypes5.func
};
var Cart_default = Cart;

// prepared-source/F46/containers/CartContainer.js
var CartContainer = ({ products: products2, total, checkout: checkout2 }) => <Cart_default
  products={products2}
  total={total}
  onCheckoutClicked={() => checkout2(products2)}
/>;
CartContainer.propTypes = {
  products: PropTypes6.arrayOf(
    PropTypes6.shape({
      id: PropTypes6.number.isRequired,
      title: PropTypes6.string.isRequired,
      price: PropTypes6.number.isRequired,
      quantity: PropTypes6.number.isRequired
    })
  ).isRequired,
  total: PropTypes6.string,
  checkout: PropTypes6.func.isRequired
};
var mapStateToProps2 = (state) => ({
  products: getCartProducts(state),
  total: getTotal(state)
});
var CartContainer_default = connect2(mapStateToProps2, { checkout })(CartContainer);

// prepared-source/F46/containers/App.js
var App = () => <div>
    <h2 data-spec="shop-title">Shopping Cart Example</h2>
    <hr />
    <ProductsContainer_default />
    <hr />
    <CartContainer_default />
  </div>;
var App_default = App;

// prepared-source/F46/Fixture.jsx
function Fixture() {
  const [store] = React8.useState(() => {
    const value = createStore(reducers_default, applyMiddleware(thunk));
    value.dispatch(getAllProducts());
    return value;
  });
  return <Provider store={store}><App_default /></Provider>;
}
export {
  Fixture as default
};
