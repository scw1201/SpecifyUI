import * as React8 from "react";
import Box4 from "@mui/material/Box";
import Button2 from "@mui/material/Button";
import Card2 from "@mui/material/Card";
import CardContent2 from "@mui/material/CardContent";
import CssBaseline from "@mui/material/CssBaseline";
import Grid3 from "@mui/material/Grid";
import Stack3 from "@mui/material/Stack";
import Step from "@mui/material/Step";
import StepLabel from "@mui/material/StepLabel";
import Stepper from "@mui/material/Stepper";
import Typography4 from "@mui/material/Typography";
import ChevronLeftRoundedIcon from "@mui/icons-material/ChevronLeftRounded";
import ChevronRightRoundedIcon from "@mui/icons-material/ChevronRightRounded";
import Checkbox from "@mui/material/Checkbox";
import FormControlLabel from "@mui/material/FormControlLabel";
import FormLabel from "@mui/material/FormLabel";
import Grid from "@mui/material/Grid";
import OutlinedInput from "@mui/material/OutlinedInput";
import { styled } from "@mui/material/styles";
import * as React from "react";
import PropTypes from "prop-types";
import List from "@mui/material/List";
import ListItem from "@mui/material/ListItem";
import ListItemText from "@mui/material/ListItemText";
import Typography from "@mui/material/Typography";
import * as React2 from "react";
import PropTypes2 from "prop-types";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Drawer from "@mui/material/Drawer";
import IconButton from "@mui/material/IconButton";
import CloseIcon from "@mui/icons-material/Close";
import ExpandMoreRoundedIcon from "@mui/icons-material/ExpandMoreRounded";
import * as React3 from "react";
import Alert from "@mui/material/Alert";
import Box2 from "@mui/material/Box";
import MuiCard from "@mui/material/Card";
import CardActionArea from "@mui/material/CardActionArea";
import CardContent from "@mui/material/CardContent";
import Checkbox2 from "@mui/material/Checkbox";
import FormControl from "@mui/material/FormControl";
import FormControlLabel2 from "@mui/material/FormControlLabel";
import FormLabel2 from "@mui/material/FormLabel";
import OutlinedInput2 from "@mui/material/OutlinedInput";
import RadioGroup from "@mui/material/RadioGroup";
import Stack from "@mui/material/Stack";
import Typography2 from "@mui/material/Typography";
import { styled as styled2 } from "@mui/material/styles";
import AccountBalanceRoundedIcon from "@mui/icons-material/AccountBalanceRounded";
import CreditCardRoundedIcon from "@mui/icons-material/CreditCardRounded";
import SimCardRoundedIcon from "@mui/icons-material/SimCardRounded";
import WarningRoundedIcon from "@mui/icons-material/WarningRounded";
import * as React4 from "react";
import Divider from "@mui/material/Divider";
import Grid2 from "@mui/material/Grid";
import List2 from "@mui/material/List";
import ListItem2 from "@mui/material/ListItem";
import ListItemText2 from "@mui/material/ListItemText";
import Stack2 from "@mui/material/Stack";
import Typography3 from "@mui/material/Typography";
import SvgIcon from "@mui/material/SvgIcon";
import * as React6 from "react";
import PropTypes3 from "prop-types";
import { ThemeProvider, createTheme as createTheme2 } from "@mui/material/styles";
import { alpha as alpha2 } from "@mui/material/styles";
import { outlinedInputClasses } from "@mui/material/OutlinedInput";
import { svgIconClasses } from "@mui/material/SvgIcon";
import { toggleButtonGroupClasses } from "@mui/material/ToggleButtonGroup";
import { toggleButtonClasses } from "@mui/material/ToggleButton";
import CheckBoxOutlineBlankRoundedIcon from "@mui/icons-material/CheckBoxOutlineBlankRounded";
import CheckRoundedIcon from "@mui/icons-material/CheckRounded";
import RemoveRoundedIcon from "@mui/icons-material/RemoveRounded";
import { createTheme, alpha } from "@mui/material/styles";
import { alpha as alpha3 } from "@mui/material/styles";
import { svgIconClasses as svgIconClasses2 } from "@mui/material/SvgIcon";
import { typographyClasses } from "@mui/material/Typography";
import { buttonBaseClasses } from "@mui/material/ButtonBase";
import { chipClasses } from "@mui/material/Chip";
import { iconButtonClasses } from "@mui/material/IconButton";
import { alpha as alpha4 } from "@mui/material/styles";
import * as React5 from "react";
import { alpha as alpha5 } from "@mui/material/styles";
import { buttonBaseClasses as buttonBaseClasses2 } from "@mui/material/ButtonBase";
import { dividerClasses } from "@mui/material/Divider";
import { menuItemClasses } from "@mui/material/MenuItem";
import { selectClasses } from "@mui/material/Select";
import { tabClasses } from "@mui/material/Tab";
import UnfoldMoreRoundedIcon from "@mui/icons-material/UnfoldMoreRounded";
import { alpha as alpha6 } from "@mui/material/styles";
import * as React7 from "react";
import DarkModeIcon from "@mui/icons-material/DarkModeRounded";
import LightModeIcon from "@mui/icons-material/LightModeRounded";
import Box3 from "@mui/material/Box";
import IconButton2 from "@mui/material/IconButton";
import Menu from "@mui/material/Menu";
import MenuItem from "@mui/material/MenuItem";
import { useColorScheme } from "@mui/material/styles";
// prepared-source/checkout/Checkout.js















// prepared-source/checkout/components/AddressForm.js






var FormGrid = styled(Grid)(() => ({
  display: "flex",
  flexDirection: "column"
}));
function AddressForm() {
  return <Grid container spacing={3}>
      <FormGrid size={{ xs: 12, md: 6 }}>
        <FormLabel htmlFor="first-name" required>
          First name
        </FormLabel>
        <OutlinedInput
    id="first-name"
    name="first-name"
    type="text"
    placeholder="John"
    autoComplete="given-name"
    required
    size="small"
  />
      </FormGrid>
      <FormGrid size={{ xs: 12, md: 6 }}>
        <FormLabel htmlFor="last-name" required>
          Last name
        </FormLabel>
        <OutlinedInput
    id="last-name"
    name="last-name"
    type="text"
    placeholder="Snow"
    autoComplete="family-name"
    required
    size="small"
  />
      </FormGrid>
      <FormGrid size={{ xs: 12 }}>
        <FormLabel htmlFor="address1" required>
          Address line 1
        </FormLabel>
        <OutlinedInput
    id="address1"
    name="address1"
    type="text"
    placeholder="Street name and number"
    autoComplete="shipping address-line1"
    required
    size="small"
  />
      </FormGrid>
      <FormGrid size={{ xs: 12 }}>
        <FormLabel htmlFor="address2">Address line 2</FormLabel>
        <OutlinedInput
    id="address2"
    name="address2"
    type="text"
    placeholder="Apartment, suite, unit, etc. (optional)"
    autoComplete="shipping address-line2"
    required
    size="small"
  />
      </FormGrid>
      <FormGrid size={{ xs: 6 }}>
        <FormLabel htmlFor="city" required>
          City
        </FormLabel>
        <OutlinedInput
    id="city"
    name="city"
    type="text"
    placeholder="New York"
    autoComplete="address-level2"
    required
    size="small"
  />
      </FormGrid>
      <FormGrid size={{ xs: 6 }}>
        <FormLabel htmlFor="state" required>
          State
        </FormLabel>
        <OutlinedInput
    id="state"
    name="state"
    type="text"
    placeholder="NY"
    autoComplete="address-level1"
    required
    size="small"
  />
      </FormGrid>
      <FormGrid size={{ xs: 6 }}>
        <FormLabel htmlFor="zip" required>
          Zip / Postal code
        </FormLabel>
        <OutlinedInput
    id="zip"
    name="zip"
    type="text"
    placeholder="12345"
    autoComplete="shipping postal-code"
    required
    size="small"
  />
      </FormGrid>
      <FormGrid size={{ xs: 6 }}>
        <FormLabel htmlFor="country" required>
          Country
        </FormLabel>
        <OutlinedInput
    id="country"
    name="country"
    type="text"
    placeholder="United States"
    autoComplete="shipping country-name"
    required
    size="small"
  />
      </FormGrid>
      <FormGrid size={{ xs: 12 }}>
        <FormControlLabel
    control={<Checkbox name="saveAddress" value="yes" />}
    label="Use this address for payment details"
  />
      </FormGrid>
    </Grid>;
}

// prepared-source/checkout/components/Info.js






var products = [
  {
    name: "Professional plan",
    desc: "Monthly subscription",
    price: "$15.00"
  },
  {
    name: "Dedicated support",
    desc: "Included in the Professional plan",
    price: "Free"
  },
  {
    name: "Hardware",
    desc: "Devices needed for development",
    price: "$69.99"
  },
  {
    name: "Landing page template",
    desc: "License",
    price: "$49.99"
  }
];
function Info({ totalPrice }) {
  return <React.Fragment>
      <Typography variant="subtitle2" sx={{ color: "text.secondary" }}>
        Total
      </Typography>
      <Typography variant="h4" gutterBottom>
        {totalPrice}
      </Typography>
      <List disablePadding>
        {products.map((product) => <ListItem key={product.name} sx={{ py: 1, px: 0 }}>
            <ListItemText
    sx={{ mr: 2 }}
    primary={product.name}
    secondary={product.desc}
  />
            <Typography variant="body1" sx={{ fontWeight: "medium" }}>
              {product.price}
            </Typography>
          </ListItem>)}
      </List>
    </React.Fragment>;
}
Info.propTypes = {
  totalPrice: PropTypes.string.isRequired
};
var Info_default = Info;

// prepared-source/checkout/components/InfoMobile.js








function InfoMobile({ totalPrice }) {
  const [open, setOpen] = React2.useState(false);
  const toggleDrawer = (newOpen) => () => {
    setOpen(newOpen);
  };
  const DrawerList = <Box sx={{ width: "auto", px: 3, pb: 3, pt: 8 }} role="none">
      <IconButton
    onClick={toggleDrawer(false)}
    sx={{ position: "absolute", right: 8, top: 8 }}
  >
        <CloseIcon />
      </IconButton>
      <Info_default totalPrice={totalPrice} />
    </Box>;
  return <div>
      <Button
    variant="text"
    endIcon={<ExpandMoreRoundedIcon />}
    onClick={toggleDrawer(true)}
  >
        View details
      </Button>
      <Drawer
    open={open}
    anchor="top"
    onClose={toggleDrawer(false)}
    slotProps={{
      paper: {
        sx: {
          top: "var(--template-frame-height, 0px)",
          backgroundImage: "none",
          backgroundColor: "background.paper"
        }
      }
    }}
  >
        {DrawerList}
      </Drawer>
    </div>;
}
InfoMobile.propTypes = {
  totalPrice: PropTypes2.string.isRequired
};
var InfoMobile_default = InfoMobile;

// prepared-source/checkout/components/PaymentForm.js



















var Card = styled2(MuiCard)(({ theme }) => ({
  border: "1px solid",
  borderColor: (theme.vars || theme).palette.divider,
  width: "100%",
  "&:hover": {
    background: "linear-gradient(to bottom right, hsla(210, 100%, 97%, 0.5) 25%, hsla(210, 100%, 90%, 0.3) 100%)",
    borderColor: "primary.light",
    boxShadow: "0px 2px 8px hsla(0, 0%, 0%, 0.1)",
    ...theme.applyStyles("dark", {
      background: "linear-gradient(to right bottom, hsla(210, 100%, 12%, 0.2) 25%, hsla(210, 100%, 16%, 0.2) 100%)",
      borderColor: "primary.dark",
      boxShadow: "0px 1px 8px hsla(210, 100%, 25%, 0.5) "
    })
  },
  [theme.breakpoints.up("md")]: {
    flexGrow: 1,
    maxWidth: `calc(50% - ${theme.spacing(1)})`
  },
  variants: [
    {
      props: ({ selected }) => selected,
      style: {
        borderColor: (theme.vars || theme).palette.primary.light,
        ...theme.applyStyles("dark", {
          borderColor: (theme.vars || theme).palette.primary.dark
        })
      }
    }
  ]
}));
var PaymentContainer = styled2("div")(({ theme }) => ({
  display: "flex",
  flexDirection: "column",
  justifyContent: "space-between",
  width: "100%",
  height: 375,
  padding: theme.spacing(3),
  borderRadius: `calc(${theme.shape.borderRadius}px + 4px)`,
  border: "1px solid ",
  borderColor: (theme.vars || theme).palette.divider,
  background: "linear-gradient(to bottom right, hsla(220, 35%, 97%, 0.3) 25%, hsla(220, 20%, 88%, 0.3) 100%)",
  boxShadow: "0px 4px 8px hsla(210, 0%, 0%, 0.05)",
  [theme.breakpoints.up("xs")]: {
    height: 300
  },
  [theme.breakpoints.up("sm")]: {
    height: 350
  },
  ...theme.applyStyles("dark", {
    background: "linear-gradient(to right bottom, hsla(220, 30%, 6%, 0.2) 25%, hsla(220, 20%, 25%, 0.2) 100%)",
    boxShadow: "0px 4px 8px hsl(220, 35%, 0%)"
  })
}));
var FormGrid2 = styled2("div")(() => ({
  display: "flex",
  flexDirection: "column"
}));
function PaymentForm() {
  const [paymentType, setPaymentType] = React3.useState("creditCard");
  const [cardNumber, setCardNumber] = React3.useState("");
  const [cvv, setCvv] = React3.useState("");
  const [expirationDate, setExpirationDate] = React3.useState("");
  const handlePaymentTypeChange = (event) => {
    setPaymentType(event.target.value);
  };
  const handleCardNumberChange = (event) => {
    const value = event.target.value.replace(/\D/g, "");
    const formattedValue = value.replace(/(\d{4})(?=\d)/g, "$1 ");
    if (value.length <= 16) {
      setCardNumber(formattedValue);
    }
  };
  const handleCvvChange = (event) => {
    const value = event.target.value.replace(/\D/g, "");
    if (value.length <= 3) {
      setCvv(value);
    }
  };
  const handleExpirationDateChange = (event) => {
    const value = event.target.value.replace(/\D/g, "");
    const formattedValue = value.replace(/(\d{2})(?=\d{2})/, "$1/");
    if (value.length <= 4) {
      setExpirationDate(formattedValue);
    }
  };
  return <Stack spacing={{ xs: 3, sm: 6 }}>
      <FormControl component="fieldset" fullWidth>
        <RadioGroup
    aria-label="Payment options"
    name="paymentType"
    value={paymentType}
    onChange={handlePaymentTypeChange}
    sx={{
      display: "flex",
      flexDirection: { xs: "column", sm: "row" },
      gap: 2
    }}
  >
          <Card selected={paymentType === "creditCard"}>
            <CardActionArea
    onClick={() => setPaymentType("creditCard")}
    sx={{
      ".MuiCardActionArea-focusHighlight": {
        backgroundColor: "transparent"
      },
      "&:focus-visible": {
        backgroundColor: "action.hover"
      }
    }}
  >
              <CardContent sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                <CreditCardRoundedIcon
    fontSize="small"
    sx={[
      (theme) => ({
        color: "grey.400",
        ...theme.applyStyles("dark", {
          color: "grey.600"
        })
      }),
      paymentType === "creditCard" && {
        color: "primary.main"
      }
    ]}
  />
                <Typography2 sx={{ fontWeight: "medium" }}>Card</Typography2>
              </CardContent>
            </CardActionArea>
          </Card>
          <Card selected={paymentType === "bankTransfer"}>
            <CardActionArea
    onClick={() => setPaymentType("bankTransfer")}
    sx={{
      ".MuiCardActionArea-focusHighlight": {
        backgroundColor: "transparent"
      },
      "&:focus-visible": {
        backgroundColor: "action.hover"
      }
    }}
  >
              <CardContent sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                <AccountBalanceRoundedIcon
    fontSize="small"
    sx={[
      (theme) => ({
        color: "grey.400",
        ...theme.applyStyles("dark", {
          color: "grey.600"
        })
      }),
      paymentType === "bankTransfer" && {
        color: "primary.main"
      }
    ]}
  />
                <Typography2 sx={{ fontWeight: "medium" }}>Bank account</Typography2>
              </CardContent>
            </CardActionArea>
          </Card>
        </RadioGroup>
      </FormControl>
      {paymentType === "creditCard" && <Box2 sx={{ display: "flex", flexDirection: "column", gap: 2 }}>
          <PaymentContainer>
            <Box2 sx={{ display: "flex", justifyContent: "space-between" }}>
              <Typography2 variant="subtitle2">Credit card</Typography2>
              <CreditCardRoundedIcon sx={{ color: "text.secondary" }} />
            </Box2>
            <SimCardRoundedIcon
    sx={{
      fontSize: { xs: 48, sm: 56 },
      transform: "rotate(90deg)",
      color: "text.secondary"
    }}
  />
            <Box2
    sx={{
      display: "flex",
      justifyContent: "space-between",
      width: "100%",
      gap: 2
    }}
  >
              <FormGrid2 sx={{ flexGrow: 1 }}>
                <FormLabel2 htmlFor="card-number" required>
                  Card number
                </FormLabel2>
                <OutlinedInput2
    id="card-number"
    autoComplete="card-number"
    placeholder="0000 0000 0000 0000"
    required
    size="small"
    value={cardNumber}
    onChange={handleCardNumberChange}
  />
              </FormGrid2>
              <FormGrid2 sx={{ maxWidth: "20%" }}>
                <FormLabel2 htmlFor="cvv" required>
                  CVV
                </FormLabel2>
                <OutlinedInput2
    id="cvv"
    autoComplete="CVV"
    placeholder="123"
    required
    size="small"
    value={cvv}
    onChange={handleCvvChange}
  />
              </FormGrid2>
            </Box2>
            <Box2 sx={{ display: "flex", gap: 2 }}>
              <FormGrid2 sx={{ flexGrow: 1 }}>
                <FormLabel2 htmlFor="card-name" required>
                  Name
                </FormLabel2>
                <OutlinedInput2
    id="card-name"
    autoComplete="card-name"
    placeholder="John Smith"
    required
    size="small"
  />
              </FormGrid2>
              <FormGrid2 sx={{ flexGrow: 1 }}>
                <FormLabel2 htmlFor="card-expiration" required>
                  Expiration date
                </FormLabel2>
                <OutlinedInput2
    id="card-expiration"
    autoComplete="card-expiration"
    placeholder="MM/YY"
    required
    size="small"
    value={expirationDate}
    onChange={handleExpirationDateChange}
  />
              </FormGrid2>
            </Box2>
          </PaymentContainer>
          <FormControlLabel2
    control={<Checkbox2 name="saveCard" />}
    label="Remember credit card details for next time"
  />
        </Box2>}
      {paymentType === "bankTransfer" && <Box2 sx={{ display: "flex", flexDirection: "column", gap: 2 }}>
          <Alert severity="warning" icon={<WarningRoundedIcon />}>
            Your order will be processed once we receive the funds.
          </Alert>
          <Typography2 variant="subtitle1" sx={{ fontWeight: "medium" }}>
            Bank account
          </Typography2>
          <Typography2 variant="body1" gutterBottom>
            Please transfer the payment to the bank account details shown below.
          </Typography2>
          <Box2 sx={{ display: "flex", gap: 1 }}>
            <Typography2 variant="body1" sx={{ color: "text.secondary" }}>
              Bank:
            </Typography2>
            <Typography2 variant="body1" sx={{ fontWeight: "medium" }}>
              Mastercredit
            </Typography2>
          </Box2>
          <Box2 sx={{ display: "flex", gap: 1 }}>
            <Typography2 variant="body1" sx={{ color: "text.secondary" }}>
              Account number:
            </Typography2>
            <Typography2 variant="body1" sx={{ fontWeight: "medium" }}>
              123456789
            </Typography2>
          </Box2>
          <Box2 sx={{ display: "flex", gap: 1 }}>
            <Typography2 variant="body1" sx={{ color: "text.secondary" }}>
              Routing number:
            </Typography2>
            <Typography2 variant="body1" sx={{ fontWeight: "medium" }}>
              987654321
            </Typography2>
          </Box2>
        </Box2>}
    </Stack>;
}

// prepared-source/checkout/components/Review.js








var addresses = ["1 MUI Drive", "Reactville", "Anytown", "99999", "USA"];
var payments = [
  { name: "Card type:", detail: "Visa" },
  { name: "Card holder:", detail: "Mr. John Smith" },
  { name: "Card number:", detail: "xxxx-xxxx-xxxx-1234" },
  { name: "Expiry date:", detail: "04/2024" }
];
function Review() {
  return <Stack2 spacing={2}>
      <List2 disablePadding>
        <ListItem2 sx={{ py: 1, px: 0 }}>
          <ListItemText2 primary="Products" secondary="4 selected" />
          <Typography3 variant="body2">$134.98</Typography3>
        </ListItem2>
        <ListItem2 sx={{ py: 1, px: 0 }}>
          <ListItemText2 primary="Shipping" secondary="Plus taxes" />
          <Typography3 variant="body2">$9.99</Typography3>
        </ListItem2>
        <ListItem2 sx={{ py: 1, px: 0 }}>
          <ListItemText2 primary="Total" />
          <Typography3 variant="subtitle1" sx={{ fontWeight: 700 }}>
            $144.97
          </Typography3>
        </ListItem2>
      </List2>
      <Divider />
      <Stack2
    direction="column"
    divider={<Divider flexItem />}
    spacing={2}
    sx={{ my: 2 }}
  >
        <div>
          <Typography3 variant="subtitle2" gutterBottom>
            Shipment details
          </Typography3>
          <Typography3 gutterBottom>John Smith</Typography3>
          <Typography3 gutterBottom sx={{ color: "text.secondary" }}>
            {addresses.join(", ")}
          </Typography3>
        </div>
        <div>
          <Typography3 variant="subtitle2" gutterBottom>
            Payment details
          </Typography3>
          <Grid2 container>
            {payments.map((payment) => <React4.Fragment key={payment.name}>
                <Stack2 direction="row" spacing={1} sx={{ width: "100%", mb: 1 }}>
                  <Typography3 variant="body1" sx={{ color: "text.secondary" }}>
                    {payment.name}
                  </Typography3>
                  <Typography3 variant="body2">{payment.detail}</Typography3>
                </Stack2>
              </React4.Fragment>)}
          </Grid2>
        </div>
      </Stack2>
    </Stack2>;
}

// prepared-source/checkout/components/SitemarkIcon.js

function SitemarkIcon() {
  return <SvgIcon sx={{ height: 40, width: 100 }}>
      <svg width={86} height={19} viewBox="0 0 86 19" fill="none">
        <path
    fill="#B4C0D3"
    d="m.787 12.567 6.055-2.675 3.485 2.006.704 6.583-4.295-.035.634-4.577-.74-.422-3.625 2.817-2.218-3.697Z"
  />
        <path
    fill="#00D3AB"
    d="m10.714 11.616 5.352 3.908 2.112-3.767-4.295-1.725v-.845l4.295-1.76-2.112-3.732-5.352 3.908v4.013Z"
  />
        <path
    fill="#4876EF"
    d="m10.327 7.286.704-6.583-4.295.07.634 4.577-.74.422-3.66-2.816L.786 6.617l6.055 2.676 3.485-2.007Z"
  />
        <path
    fill="#4876EE"
    d="M32.507 8.804v6.167h2.312v-7.86h-3.366v1.693h1.054ZM32.435 6.006c.212.22.535.33.968.33.434 0 .751-.11.953-.33.213-.23.318-.516.318-.86 0-.354-.105-.641-.318-.86-.202-.23-.52-.345-.953-.345-.433 0-.756.115-.968.344-.202.22-.303.507-.303.86 0 .345.101.632.303.861ZM24.46 14.799c.655.296 1.46.444 2.413.444.896 0 1.667-.139 2.312-.416.645-.277 1.141-.664 1.488-1.162.357-.506.535-1.094.535-1.764 0-.65-.169-1.2-.506-1.649-.328-.459-.785-.818-1.373-1.076-.587-.267-1.266-.435-2.037-.502l-.809-.071c-.481-.039-.828-.168-1.04-.388a1.08 1.08 0 0 1-.318-.774c0-.23.058-.44.173-.631.116-.201.29-.359.52-.474.241-.114.535-.172.882-.172.366 0 .67.067.91.201.053.029.104.059.15.09l.012.009.052.037c.146.111.263.243.35.395.125.21.188.444.188.703h2.311c0-.689-.159-1.286-.476-1.793-.318-.516-.776-.913-1.373-1.19-.588-.287-1.296-.43-2.124-.43-.79 0-1.474.133-2.052.4a3.131 3.131 0 0 0-1.358 1.12c-.318.487-.477 1.066-.477 1.735 0 .927.314 1.673.94 2.237.626.564 1.464.89 2.514.976l.794.071c.645.058 1.113.187 1.401.388a.899.899 0 0 1 .434.788 1.181 1.181 0 0 1-.231.717c-.154.201-.38.36-.68.474-.298.115-.669.172-1.112.172-.49 0-.89-.067-1.199-.2-.308-.144-.539-.33-.694-.56a1.375 1.375 0 0 1-.216-.746h-2.297c0 .679.168 1.281.505 1.807.337.517.834.928 1.489 1.234ZM39.977 15.07c-.8 0-1.445-.095-1.936-.286a2.03 2.03 0 0 1-1.084-.99c-.221-.469-.332-1.1-.332-1.893V8.789h-1.2V7.11h1.2V4.988h2.153V7.11h2.312V8.79h-2.312v3.198c0 .373.096.66.289.86.202.192.486.287.852.287h1.17v1.937h-1.112Z"
  />
        <path
    fill="#4876EE"
    fillRule="evenodd"
    d="M43.873 14.899c.52.23 1.117.344 1.791.344.665 0 1.252-.115 1.763-.344.51-.23.934-.55 1.271-.96.337-.412.564-.88.679-1.407h-2.124c-.096.24-.279.44-.549.603-.27.162-.616.244-1.04.244-.262 0-.497-.031-.704-.093a1.572 1.572 0 0 1-.423-.194 1.662 1.662 0 0 1-.636-.803 3.159 3.159 0 0 1-.163-.645h5.784v-.775a4.28 4.28 0 0 0-.463-1.98 3.686 3.686 0 0 0-1.343-1.477c-.578-.382-1.291-.574-2.139-.574-.645 0-1.223.115-1.733.345-.501.22-.92.52-1.257.903a4.178 4.178 0 0 0-.78 1.305c-.174.478-.26.98-.26 1.506v.287c0 .507.086 1.004.26 1.492.183.478.443.913.78 1.305.347.382.775.688 1.286.918Zm-.094-4.674.02-.09a2.507 2.507 0 0 1 .117-.356c.145-.354.356-.622.636-.804.104-.067.217-.123.339-.165.204-.071.433-.107.686-.107.395 0 .723.09.983.272.27.173.472.426.607.76a2.487 2.487 0 0 1 .16.603h-3.57c.006-.038.013-.076.022-.113Z"
    clipRule="evenodd"
  />
        <path
    fill="#4876EE"
    d="M50.476 14.97V7.112h1.835v1.98a4.54 4.54 0 0 1 .173-.603c.202-.536.506-.937.91-1.205.405-.277.9-.416 1.488-.416h.101c.598 0 1.094.139 1.489.416.404.268.707.67.91 1.205l.016.04.013.037.028-.077c.212-.536.52-.937.925-1.205.405-.277.901-.416 1.489-.416h.1c.598 0 1.098.139 1.503.416.414.268.727.67.94 1.205.211.535.317 1.205.317 2.008v4.475h-2.312v-4.604c0-.43-.115-.78-.346-1.047-.222-.268-.54-.402-.954-.402-.414 0-.742.139-.982.416-.241.268-.362.626-.362 1.076v4.56h-2.326v-4.603c0-.43-.115-.78-.346-1.047-.222-.268-.535-.402-.94-.402-.423 0-.756.139-.996.416-.241.268-.362.626-.362 1.076v4.56h-2.311Z"
  />
        <path
    fill="#4876EE"
    fillRule="evenodd"
    d="M68.888 13.456v1.515h1.834v-4.82c0-.726-.144-1.319-.433-1.778-.289-.468-.712-.817-1.271-1.047-.549-.23-1.228-.344-2.037-.344a27.76 27.76 0 0 0-.896.014c-.318.01-.626.024-.924.043l-.229.016a36.79 36.79 0 0 0-.552.042v1.936a81.998 81.998 0 0 1 1.733-.09 37.806 37.806 0 0 1 1.171-.025c.424 0 .732.1.925.301.193.201.289.502.289.904v.029h-1.43c-.704 0-1.325.09-1.864.272-.54.172-.959.445-1.257.818-.299.363-.448.832-.448 1.405 0 .526.12.98.361 1.363.24.373.573.66.997.86.433.201.934.302 1.502.302.55 0 1.012-.1 1.388-.302.385-.2.683-.487.895-.86a2.443 2.443 0 0 0 .228-.498l.018-.056Zm-.39-1.397v-.63h-1.445c-.405 0-.718.1-.939.3-.212.192-.318.455-.318.79 0 .157.026.3.08.429a.99.99 0 0 0 .238.345c.221.191.534.287.939.287a2.125 2.125 0 0 0 .394-.038c.106-.021.206-.052.3-.092.212-.095.385-.253.52-.473.135-.22.212-.526.23-.918Z"
    clipRule="evenodd"
  />
        <path
    fill="#4876EE"
    d="M72.106 14.97V7.11h1.835v2.595c.088-.74.31-1.338.665-1.791.481-.603 1.174-.904 2.08-.904h.303v1.98h-.578c-.635 0-1.127.172-1.473.516-.347.334-.52.822-.52 1.463v4.001h-2.312ZM79.92 11.298h.767l2.499 3.672h2.6l-3.169-4.51 2.606-3.35h-2.427l-2.875 3.737V4.5h-2.312v10.47h2.312v-3.672Z"
  />
      </svg>
    </SvgIcon>;
}

// prepared-source/shared-theme/AppTheme.js




// prepared-source/shared-theme/customizations/inputs.js









// prepared-source/shared-theme/themePrimitives.js

var defaultTheme = createTheme();
var customShadows = [...defaultTheme.shadows];
var brand = {
  50: "hsl(210, 100%, 95%)",
  100: "hsl(210, 100%, 92%)",
  200: "hsl(210, 100%, 80%)",
  300: "hsl(210, 100%, 65%)",
  400: "hsl(210, 98%, 48%)",
  500: "hsl(210, 98%, 42%)",
  600: "hsl(210, 98%, 55%)",
  700: "hsl(210, 100%, 35%)",
  800: "hsl(210, 100%, 16%)",
  900: "hsl(210, 100%, 21%)"
};
var gray = {
  50: "hsl(220, 35%, 97%)",
  100: "hsl(220, 30%, 94%)",
  200: "hsl(220, 20%, 88%)",
  300: "hsl(220, 20%, 80%)",
  400: "hsl(220, 20%, 65%)",
  500: "hsl(220, 20%, 42%)",
  600: "hsl(220, 20%, 35%)",
  700: "hsl(220, 20%, 25%)",
  800: "hsl(220, 30%, 6%)",
  900: "hsl(220, 35%, 3%)"
};
var green = {
  50: "hsl(120, 80%, 98%)",
  100: "hsl(120, 75%, 94%)",
  200: "hsl(120, 75%, 87%)",
  300: "hsl(120, 61%, 77%)",
  400: "hsl(120, 44%, 53%)",
  500: "hsl(120, 59%, 30%)",
  600: "hsl(120, 70%, 25%)",
  700: "hsl(120, 75%, 16%)",
  800: "hsl(120, 84%, 10%)",
  900: "hsl(120, 87%, 6%)"
};
var orange = {
  50: "hsl(45, 100%, 97%)",
  100: "hsl(45, 92%, 90%)",
  200: "hsl(45, 94%, 80%)",
  300: "hsl(45, 90%, 65%)",
  400: "hsl(45, 90%, 40%)",
  500: "hsl(45, 90%, 35%)",
  600: "hsl(45, 91%, 25%)",
  700: "hsl(45, 94%, 20%)",
  800: "hsl(45, 95%, 16%)",
  900: "hsl(45, 93%, 12%)"
};
var red = {
  50: "hsl(0, 100%, 97%)",
  100: "hsl(0, 92%, 90%)",
  200: "hsl(0, 94%, 80%)",
  300: "hsl(0, 90%, 65%)",
  400: "hsl(0, 90%, 40%)",
  500: "hsl(0, 90%, 30%)",
  600: "hsl(0, 91%, 25%)",
  700: "hsl(0, 94%, 18%)",
  800: "hsl(0, 95%, 12%)",
  900: "hsl(0, 93%, 6%)"
};
var colorSchemes = {
  light: {
    palette: {
      primary: {
        light: brand[200],
        main: brand[400],
        dark: brand[700],
        contrastText: brand[50]
      },
      info: {
        light: brand[100],
        main: brand[300],
        dark: brand[600],
        contrastText: gray[50]
      },
      warning: {
        light: orange[300],
        main: orange[400],
        dark: orange[800]
      },
      error: {
        light: red[300],
        main: red[400],
        dark: red[800]
      },
      success: {
        light: green[300],
        main: green[400],
        dark: green[800]
      },
      grey: {
        ...gray
      },
      divider: alpha(gray[300], 0.4),
      background: {
        default: "hsl(0, 0%, 99%)",
        paper: "hsl(220, 35%, 97%)"
      },
      text: {
        primary: gray[800],
        secondary: gray[600],
        warning: orange[400]
      },
      action: {
        hover: alpha(gray[200], 0.2),
        selected: `${alpha(gray[200], 0.3)}`
      },
      baseShadow: "hsla(220, 30%, 5%, 0.07) 0px 4px 16px 0px, hsla(220, 25%, 10%, 0.07) 0px 8px 16px -5px"
    }
  },
  dark: {
    palette: {
      primary: {
        contrastText: brand[50],
        light: brand[300],
        main: brand[400],
        dark: brand[700]
      },
      info: {
        contrastText: brand[300],
        light: brand[500],
        main: brand[700],
        dark: brand[900]
      },
      warning: {
        light: orange[400],
        main: orange[500],
        dark: orange[700]
      },
      error: {
        light: red[400],
        main: red[500],
        dark: red[700]
      },
      success: {
        light: green[400],
        main: green[500],
        dark: green[700]
      },
      grey: {
        ...gray
      },
      divider: alpha(gray[700], 0.6),
      background: {
        default: gray[900],
        paper: "hsl(220, 30%, 7%)"
      },
      text: {
        primary: "hsl(0, 0%, 100%)",
        secondary: gray[400]
      },
      action: {
        hover: alpha(gray[600], 0.2),
        selected: alpha(gray[600], 0.3)
      },
      baseShadow: "hsla(220, 30%, 5%, 0.7) 0px 4px 16px 0px, hsla(220, 25%, 10%, 0.8) 0px 8px 16px -5px"
    }
  }
};
var typography = {
  fontFamily: "Inter, sans-serif",
  h1: {
    fontSize: defaultTheme.typography.pxToRem(48),
    fontWeight: 600,
    lineHeight: 1.2,
    letterSpacing: -0.5
  },
  h2: {
    fontSize: defaultTheme.typography.pxToRem(36),
    fontWeight: 600,
    lineHeight: 1.2
  },
  h3: {
    fontSize: defaultTheme.typography.pxToRem(30),
    lineHeight: 1.2
  },
  h4: {
    fontSize: defaultTheme.typography.pxToRem(24),
    fontWeight: 600,
    lineHeight: 1.5
  },
  h5: {
    fontSize: defaultTheme.typography.pxToRem(20),
    fontWeight: 600
  },
  h6: {
    fontSize: defaultTheme.typography.pxToRem(18),
    fontWeight: 600
  },
  subtitle1: {
    fontSize: defaultTheme.typography.pxToRem(18)
  },
  subtitle2: {
    fontSize: defaultTheme.typography.pxToRem(14),
    fontWeight: 500
  },
  body1: {
    fontSize: defaultTheme.typography.pxToRem(14)
  },
  body2: {
    fontSize: defaultTheme.typography.pxToRem(14),
    fontWeight: 400
  },
  caption: {
    fontSize: defaultTheme.typography.pxToRem(12),
    fontWeight: 400
  }
};
var shape = {
  borderRadius: 8
};
var defaultShadows = [
  "none",
  "var(--template-palette-baseShadow)",
  ...defaultTheme.shadows.slice(2)
];
var shadows = defaultShadows;

// prepared-source/shared-theme/customizations/inputs.js
var inputsCustomizations = {
  MuiButtonBase: {
    defaultProps: {
      disableTouchRipple: true,
      disableRipple: true
    },
    styleOverrides: {
      root: ({ theme }) => ({
        boxSizing: "border-box",
        transition: "all 100ms ease-in",
        "&:focus-visible": {
          outline: `3px solid ${alpha2(theme.palette.primary.main, 0.5)}`,
          outlineOffset: "2px"
        }
      })
    }
  },
  MuiButton: {
    styleOverrides: {
      root: ({ theme }) => ({
        boxShadow: "none",
        borderRadius: (theme.vars || theme).shape.borderRadius,
        textTransform: "none",
        variants: [
          {
            props: {
              size: "small"
            },
            style: {
              height: "2.25rem",
              padding: "8px 12px"
            }
          },
          {
            props: {
              size: "medium"
            },
            style: {
              height: "2.5rem"
              // 40px
            }
          },
          {
            props: {
              color: "primary",
              variant: "contained"
            },
            style: {
              color: "white",
              backgroundColor: gray[900],
              backgroundImage: `linear-gradient(to bottom, ${gray[700]}, ${gray[800]})`,
              boxShadow: `inset 0 1px 0 ${gray[600]}, inset 0 -1px 0 1px hsl(220, 0%, 0%)`,
              border: `1px solid ${gray[700]}`,
              "&:hover": {
                backgroundImage: "none",
                backgroundColor: gray[700],
                boxShadow: "none"
              },
              "&:active": {
                backgroundColor: gray[800]
              },
              ...theme.applyStyles("dark", {
                color: "black",
                backgroundColor: gray[50],
                backgroundImage: `linear-gradient(to bottom, ${gray[100]}, ${gray[50]})`,
                boxShadow: "inset 0 -1px 0  hsl(220, 30%, 80%)",
                border: `1px solid ${gray[50]}`,
                "&:hover": {
                  backgroundImage: "none",
                  backgroundColor: gray[300],
                  boxShadow: "none"
                },
                "&:active": {
                  backgroundColor: gray[400]
                }
              })
            }
          },
          {
            props: {
              color: "secondary",
              variant: "contained"
            },
            style: {
              color: "white",
              backgroundColor: brand[300],
              backgroundImage: `linear-gradient(to bottom, ${alpha2(brand[400], 0.8)}, ${brand[500]})`,
              boxShadow: `inset 0 2px 0 ${alpha2(brand[200], 0.2)}, inset 0 -2px 0 ${alpha2(brand[700], 0.4)}`,
              border: `1px solid ${brand[500]}`,
              "&:hover": {
                backgroundColor: brand[700],
                boxShadow: "none"
              },
              "&:active": {
                backgroundColor: brand[700],
                backgroundImage: "none"
              }
            }
          },
          {
            props: {
              variant: "outlined"
            },
            style: {
              color: (theme.vars || theme).palette.text.primary,
              border: "1px solid",
              borderColor: gray[200],
              backgroundColor: alpha2(gray[50], 0.3),
              "&:hover": {
                backgroundColor: gray[100],
                borderColor: gray[300]
              },
              "&:active": {
                backgroundColor: gray[200]
              },
              ...theme.applyStyles("dark", {
                backgroundColor: gray[800],
                borderColor: gray[700],
                "&:hover": {
                  backgroundColor: gray[900],
                  borderColor: gray[600]
                },
                "&:active": {
                  backgroundColor: gray[900]
                }
              })
            }
          },
          {
            props: {
              color: "secondary",
              variant: "outlined"
            },
            style: {
              color: brand[700],
              border: "1px solid",
              borderColor: brand[200],
              backgroundColor: brand[50],
              "&:hover": {
                backgroundColor: brand[100],
                borderColor: brand[400]
              },
              "&:active": {
                backgroundColor: alpha2(brand[200], 0.7)
              },
              ...theme.applyStyles("dark", {
                color: brand[50],
                border: "1px solid",
                borderColor: brand[900],
                backgroundColor: alpha2(brand[900], 0.3),
                "&:hover": {
                  borderColor: brand[700],
                  backgroundColor: alpha2(brand[900], 0.6)
                },
                "&:active": {
                  backgroundColor: alpha2(brand[900], 0.5)
                }
              })
            }
          },
          {
            props: {
              variant: "text"
            },
            style: {
              color: gray[600],
              "&:hover": {
                backgroundColor: gray[100]
              },
              "&:active": {
                backgroundColor: gray[200]
              },
              ...theme.applyStyles("dark", {
                color: gray[50],
                "&:hover": {
                  backgroundColor: gray[700]
                },
                "&:active": {
                  backgroundColor: alpha2(gray[700], 0.7)
                }
              })
            }
          },
          {
            props: {
              color: "secondary",
              variant: "text"
            },
            style: {
              color: brand[700],
              "&:hover": {
                backgroundColor: alpha2(brand[100], 0.5)
              },
              "&:active": {
                backgroundColor: alpha2(brand[200], 0.7)
              },
              ...theme.applyStyles("dark", {
                color: brand[100],
                "&:hover": {
                  backgroundColor: alpha2(brand[900], 0.5)
                },
                "&:active": {
                  backgroundColor: alpha2(brand[900], 0.3)
                }
              })
            }
          }
        ]
      })
    }
  },
  MuiIconButton: {
    styleOverrides: {
      root: ({ theme }) => ({
        boxShadow: "none",
        borderRadius: (theme.vars || theme).shape.borderRadius,
        textTransform: "none",
        fontWeight: theme.typography.fontWeightMedium,
        letterSpacing: 0,
        color: (theme.vars || theme).palette.text.primary,
        border: "1px solid ",
        borderColor: gray[200],
        backgroundColor: alpha2(gray[50], 0.3),
        "&:hover": {
          backgroundColor: gray[100],
          borderColor: gray[300]
        },
        "&:active": {
          backgroundColor: gray[200]
        },
        ...theme.applyStyles("dark", {
          backgroundColor: gray[800],
          borderColor: gray[700],
          "&:hover": {
            backgroundColor: gray[900],
            borderColor: gray[600]
          },
          "&:active": {
            backgroundColor: gray[900]
          }
        }),
        variants: [
          {
            props: {
              size: "small"
            },
            style: {
              width: "2.25rem",
              height: "2.25rem",
              padding: "0.25rem",
              [`& .${svgIconClasses.root}`]: { fontSize: "1rem" }
            }
          },
          {
            props: {
              size: "medium"
            },
            style: {
              width: "2.5rem",
              height: "2.5rem"
            }
          }
        ]
      })
    }
  },
  MuiToggleButtonGroup: {
    styleOverrides: {
      root: ({ theme }) => ({
        borderRadius: "10px",
        boxShadow: `0 4px 16px ${alpha2(gray[400], 0.2)}`,
        [`& .${toggleButtonGroupClasses.selected}`]: {
          color: brand[500]
        },
        ...theme.applyStyles("dark", {
          [`& .${toggleButtonGroupClasses.selected}`]: {
            color: "#fff"
          },
          boxShadow: `0 4px 16px ${alpha2(brand[700], 0.5)}`
        })
      })
    }
  },
  MuiToggleButton: {
    styleOverrides: {
      root: ({ theme }) => ({
        padding: "12px 16px",
        textTransform: "none",
        borderRadius: "10px",
        fontWeight: 500,
        ...theme.applyStyles("dark", {
          color: gray[400],
          boxShadow: "0 4px 16px rgba(0, 0, 0, 0.5)",
          [`&.${toggleButtonClasses.selected}`]: {
            color: brand[300]
          }
        })
      })
    }
  },
  MuiCheckbox: {
    defaultProps: {
      disableRipple: true,
      icon: <CheckBoxOutlineBlankRoundedIcon sx={{ color: "hsla(210, 0%, 0%, 0.0)" }} />,
      checkedIcon: <CheckRoundedIcon sx={{ height: 14, width: 14 }} />,
      indeterminateIcon: <RemoveRoundedIcon sx={{ height: 14, width: 14 }} />
    },
    styleOverrides: {
      root: ({ theme }) => ({
        margin: 10,
        height: 16,
        width: 16,
        borderRadius: 5,
        border: "1px solid ",
        borderColor: alpha2(gray[300], 0.8),
        boxShadow: "0 0 0 1.5px hsla(210, 0%, 0%, 0.04) inset",
        backgroundColor: alpha2(gray[100], 0.4),
        transition: "border-color, background-color, 120ms ease-in",
        "&:hover": {
          borderColor: brand[300]
        },
        "&.Mui-focusVisible": {
          outline: `3px solid ${alpha2(brand[500], 0.5)}`,
          outlineOffset: "2px",
          borderColor: brand[400]
        },
        "&.Mui-checked": {
          color: "white",
          backgroundColor: brand[500],
          borderColor: brand[500],
          boxShadow: `none`,
          "&:hover": {
            backgroundColor: brand[600]
          }
        },
        ...theme.applyStyles("dark", {
          borderColor: alpha2(gray[700], 0.8),
          boxShadow: "0 0 0 1.5px hsl(210, 0%, 0%) inset",
          backgroundColor: alpha2(gray[900], 0.8),
          "&:hover": {
            borderColor: brand[300]
          },
          "&.Mui-focusVisible": {
            borderColor: brand[400],
            outline: `3px solid ${alpha2(brand[500], 0.5)}`,
            outlineOffset: "2px"
          }
        })
      })
    }
  },
  MuiInputBase: {
    styleOverrides: {
      root: {
        border: "none"
      },
      input: {
        "&::placeholder": {
          opacity: 0.7,
          color: gray[500]
        }
      }
    }
  },
  MuiOutlinedInput: {
    styleOverrides: {
      input: {
        padding: 0
      },
      root: ({ theme }) => ({
        padding: "8px 12px",
        color: (theme.vars || theme).palette.text.primary,
        borderRadius: (theme.vars || theme).shape.borderRadius,
        border: `1px solid ${(theme.vars || theme).palette.divider}`,
        backgroundColor: (theme.vars || theme).palette.background.default,
        transition: "border 120ms ease-in",
        "&:hover": {
          borderColor: gray[400]
        },
        [`&.${outlinedInputClasses.focused}`]: {
          outline: `3px solid ${alpha2(brand[500], 0.5)}`,
          borderColor: brand[400]
        },
        ...theme.applyStyles("dark", {
          "&:hover": {
            borderColor: gray[500]
          }
        }),
        variants: [
          {
            props: {
              size: "small"
            },
            style: {
              height: "2.25rem"
            }
          },
          {
            props: {
              size: "medium"
            },
            style: {
              height: "2.5rem"
            }
          }
        ]
      }),
      notchedOutline: {
        border: "none"
      }
    }
  },
  MuiInputAdornment: {
    styleOverrides: {
      root: ({ theme }) => ({
        color: (theme.vars || theme).palette.grey[500],
        ...theme.applyStyles("dark", {
          color: (theme.vars || theme).palette.grey[400]
        })
      })
    }
  },
  MuiFormLabel: {
    styleOverrides: {
      root: ({ theme }) => ({
        typography: theme.typography.caption,
        marginBottom: 8
      })
    }
  }
};

// prepared-source/shared-theme/customizations/dataDisplay.js






var dataDisplayCustomizations = {
  MuiList: {
    styleOverrides: {
      root: {
        padding: "8px",
        display: "flex",
        flexDirection: "column",
        gap: 0
      }
    }
  },
  MuiListItem: {
    styleOverrides: {
      root: ({ theme }) => ({
        [`& .${svgIconClasses2.root}`]: {
          width: "1rem",
          height: "1rem",
          color: (theme.vars || theme).palette.text.secondary
        },
        [`& .${typographyClasses.root}`]: {
          fontWeight: 500
        },
        [`& .${buttonBaseClasses.root}`]: {
          display: "flex",
          gap: 8,
          padding: "2px 8px",
          borderRadius: (theme.vars || theme).shape.borderRadius,
          opacity: 0.7,
          "&.Mui-selected": {
            opacity: 1,
            backgroundColor: alpha3(theme.palette.action.selected, 0.3),
            [`& .${svgIconClasses2.root}`]: {
              color: (theme.vars || theme).palette.text.primary
            },
            "&:focus-visible": {
              backgroundColor: alpha3(theme.palette.action.selected, 0.3)
            },
            "&:hover": {
              backgroundColor: alpha3(theme.palette.action.selected, 0.5)
            }
          },
          "&:focus-visible": {
            backgroundColor: "transparent"
          }
        }
      })
    }
  },
  MuiListItemText: {
    styleOverrides: {
      primary: ({ theme }) => ({
        fontSize: theme.typography.body2.fontSize,
        fontWeight: 500,
        lineHeight: theme.typography.body2.lineHeight
      }),
      secondary: ({ theme }) => ({
        fontSize: theme.typography.caption.fontSize,
        lineHeight: theme.typography.caption.lineHeight
      })
    }
  },
  MuiListSubheader: {
    styleOverrides: {
      root: ({ theme }) => ({
        backgroundColor: "transparent",
        padding: "4px 8px",
        fontSize: theme.typography.caption.fontSize,
        fontWeight: 500,
        lineHeight: theme.typography.caption.lineHeight
      })
    }
  },
  MuiListItemIcon: {
    styleOverrides: {
      root: {
        minWidth: 0
      }
    }
  },
  MuiChip: {
    defaultProps: {
      size: "small"
    },
    styleOverrides: {
      root: ({ theme }) => ({
        border: "1px solid",
        borderRadius: "999px",
        [`& .${chipClasses.label}`]: {
          fontWeight: 600
        },
        variants: [
          {
            props: {
              color: "default"
            },
            style: {
              borderColor: gray[200],
              backgroundColor: gray[100],
              [`& .${chipClasses.label}`]: {
                color: gray[500]
              },
              [`& .${chipClasses.icon}`]: {
                color: gray[500]
              },
              ...theme.applyStyles("dark", {
                borderColor: gray[700],
                backgroundColor: gray[800],
                [`& .${chipClasses.label}`]: {
                  color: gray[300]
                },
                [`& .${chipClasses.icon}`]: {
                  color: gray[300]
                }
              })
            }
          },
          {
            props: {
              color: "success"
            },
            style: {
              borderColor: green[200],
              backgroundColor: green[50],
              [`& .${chipClasses.label}`]: {
                color: green[500]
              },
              [`& .${chipClasses.icon}`]: {
                color: green[500]
              },
              ...theme.applyStyles("dark", {
                borderColor: green[800],
                backgroundColor: green[900],
                [`& .${chipClasses.label}`]: {
                  color: green[300]
                },
                [`& .${chipClasses.icon}`]: {
                  color: green[300]
                }
              })
            }
          },
          {
            props: {
              color: "error"
            },
            style: {
              borderColor: red[100],
              backgroundColor: red[50],
              [`& .${chipClasses.label}`]: {
                color: red[500]
              },
              [`& .${chipClasses.icon}`]: {
                color: red[500]
              },
              ...theme.applyStyles("dark", {
                borderColor: red[800],
                backgroundColor: red[900],
                [`& .${chipClasses.label}`]: {
                  color: red[200]
                },
                [`& .${chipClasses.icon}`]: {
                  color: red[300]
                }
              })
            }
          },
          {
            props: { size: "small" },
            style: {
              maxHeight: 20,
              [`& .${chipClasses.label}`]: {
                fontSize: theme.typography.caption.fontSize
              },
              [`& .${svgIconClasses2.root}`]: {
                fontSize: theme.typography.caption.fontSize
              }
            }
          },
          {
            props: { size: "medium" },
            style: {
              [`& .${chipClasses.label}`]: {
                fontSize: theme.typography.caption.fontSize
              }
            }
          }
        ]
      })
    }
  },
  MuiTablePagination: {
    styleOverrides: {
      actions: {
        display: "flex",
        gap: 8,
        marginRight: 6,
        [`& .${iconButtonClasses.root}`]: {
          minWidth: 0,
          width: 36,
          height: 36
        }
      }
    }
  },
  MuiIcon: {
    defaultProps: {
      fontSize: "small"
    },
    styleOverrides: {
      root: {
        variants: [
          {
            props: {
              fontSize: "small"
            },
            style: {
              fontSize: "1rem"
            }
          }
        ]
      }
    }
  }
};

// prepared-source/shared-theme/customizations/feedback.js

var feedbackCustomizations = {
  MuiAlert: {
    styleOverrides: {
      root: ({ theme }) => ({
        borderRadius: 10,
        backgroundColor: orange[100],
        color: (theme.vars || theme).palette.text.primary,
        border: `1px solid ${alpha4(orange[300], 0.5)}`,
        "& .MuiAlert-icon": {
          color: orange[500]
        },
        ...theme.applyStyles("dark", {
          backgroundColor: `${alpha4(orange[900], 0.5)}`,
          border: `1px solid ${alpha4(orange[800], 0.5)}`
        })
      })
    }
  },
  MuiDialog: {
    styleOverrides: {
      root: ({ theme }) => ({
        "& .MuiDialog-paper": {
          borderRadius: "10px",
          border: "1px solid",
          borderColor: (theme.vars || theme).palette.divider
        }
      })
    }
  },
  MuiLinearProgress: {
    styleOverrides: {
      root: ({ theme }) => ({
        height: 8,
        borderRadius: 8,
        backgroundColor: gray[200],
        ...theme.applyStyles("dark", {
          backgroundColor: gray[800]
        })
      })
    }
  }
};

// prepared-source/shared-theme/customizations/navigation.js








var navigationCustomizations = {
  MuiMenuItem: {
    styleOverrides: {
      root: ({ theme }) => ({
        borderRadius: (theme.vars || theme).shape.borderRadius,
        padding: "6px 8px",
        [`&.${menuItemClasses.focusVisible}`]: {
          backgroundColor: "transparent"
        },
        [`&.${menuItemClasses.selected}`]: {
          [`&.${menuItemClasses.focusVisible}`]: {
            backgroundColor: alpha5(theme.palette.action.selected, 0.3)
          }
        }
      })
    }
  },
  MuiMenu: {
    styleOverrides: {
      list: {
        gap: "0px",
        [`&.${dividerClasses.root}`]: {
          margin: "0 -8px"
        }
      },
      paper: ({ theme }) => ({
        marginTop: "4px",
        borderRadius: (theme.vars || theme).shape.borderRadius,
        border: `1px solid ${(theme.vars || theme).palette.divider}`,
        backgroundImage: "none",
        background: "hsl(0, 0%, 100%)",
        boxShadow: "hsla(220, 30%, 5%, 0.07) 0px 4px 16px 0px, hsla(220, 25%, 10%, 0.07) 0px 8px 16px -5px",
        [`& .${buttonBaseClasses2.root}`]: {
          "&.Mui-selected": {
            backgroundColor: alpha5(theme.palette.action.selected, 0.3)
          }
        },
        ...theme.applyStyles("dark", {
          background: gray[900],
          boxShadow: "hsla(220, 30%, 5%, 0.7) 0px 4px 16px 0px, hsla(220, 25%, 10%, 0.8) 0px 8px 16px -5px"
        })
      })
    }
  },
  MuiSelect: {
    defaultProps: {
      IconComponent: React5.forwardRef((props, ref) => <UnfoldMoreRoundedIcon fontSize="small" {...props} ref={ref} />)
    },
    styleOverrides: {
      root: ({ theme }) => ({
        borderRadius: (theme.vars || theme).shape.borderRadius,
        border: "1px solid",
        borderColor: gray[200],
        backgroundColor: (theme.vars || theme).palette.background.paper,
        boxShadow: `inset 0 1px 0 1px hsla(220, 0%, 100%, 0.6), inset 0 -1px 0 1px hsla(220, 35%, 90%, 0.5)`,
        "&:hover": {
          borderColor: gray[300],
          backgroundColor: (theme.vars || theme).palette.background.paper,
          boxShadow: "none"
        },
        [`&.${selectClasses.focused}`]: {
          outlineOffset: 0,
          borderColor: gray[400]
        },
        "&:before, &:after": {
          display: "none"
        },
        ...theme.applyStyles("dark", {
          borderRadius: (theme.vars || theme).shape.borderRadius,
          borderColor: gray[700],
          backgroundColor: (theme.vars || theme).palette.background.paper,
          boxShadow: `inset 0 1px 0 1px ${alpha5(gray[700], 0.15)}, inset 0 -1px 0 1px hsla(220, 0%, 0%, 0.7)`,
          "&:hover": {
            borderColor: alpha5(gray[700], 0.7),
            backgroundColor: (theme.vars || theme).palette.background.paper,
            boxShadow: "none"
          },
          [`&.${selectClasses.focused}`]: {
            outlineOffset: 0,
            borderColor: gray[900]
          },
          "&:before, &:after": {
            display: "none"
          }
        })
      }),
      select: ({ theme }) => ({
        display: "flex",
        alignItems: "center",
        ...theme.applyStyles("dark", {
          display: "flex",
          alignItems: "center",
          "&:focus-visible": {
            backgroundColor: gray[900]
          }
        })
      })
    }
  },
  MuiLink: {
    defaultProps: {
      underline: "none"
    },
    styleOverrides: {
      root: ({ theme }) => ({
        color: (theme.vars || theme).palette.text.primary,
        fontWeight: 500,
        position: "relative",
        textDecoration: "none",
        width: "fit-content",
        "&::before": {
          content: '""',
          position: "absolute",
          width: "100%",
          height: "1px",
          bottom: 0,
          left: 0,
          backgroundColor: (theme.vars || theme).palette.text.secondary,
          opacity: 0.3,
          transition: "width 0.3s ease, opacity 0.3s ease"
        },
        "&:hover::before": {
          width: 0
        },
        "&:focus-visible": {
          outline: `3px solid ${alpha5(brand[500], 0.5)}`,
          outlineOffset: "4px",
          borderRadius: "2px"
        }
      })
    }
  },
  MuiDrawer: {
    styleOverrides: {
      paper: ({ theme }) => ({
        backgroundColor: (theme.vars || theme).palette.background.default
      })
    }
  },
  MuiPaginationItem: {
    styleOverrides: {
      root: ({ theme }) => ({
        "&.Mui-selected": {
          color: "white",
          backgroundColor: (theme.vars || theme).palette.grey[900]
        },
        ...theme.applyStyles("dark", {
          "&.Mui-selected": {
            color: "black",
            backgroundColor: (theme.vars || theme).palette.grey[50]
          }
        })
      })
    }
  },
  MuiTabs: {
    styleOverrides: {
      root: { minHeight: "fit-content" },
      indicator: ({ theme }) => ({
        backgroundColor: (theme.vars || theme).palette.grey[800],
        ...theme.applyStyles("dark", {
          backgroundColor: (theme.vars || theme).palette.grey[200]
        })
      })
    }
  },
  MuiTab: {
    styleOverrides: {
      root: ({ theme }) => ({
        padding: "6px 8px",
        marginBottom: "8px",
        textTransform: "none",
        minWidth: "fit-content",
        minHeight: "fit-content",
        color: (theme.vars || theme).palette.text.secondary,
        borderRadius: (theme.vars || theme).shape.borderRadius,
        border: "1px solid",
        borderColor: "transparent",
        ":hover": {
          color: (theme.vars || theme).palette.text.primary,
          backgroundColor: gray[100],
          borderColor: gray[200]
        },
        [`&.${tabClasses.selected}`]: {
          color: gray[900]
        },
        ...theme.applyStyles("dark", {
          ":hover": {
            color: (theme.vars || theme).palette.text.primary,
            backgroundColor: gray[800],
            borderColor: gray[700]
          },
          [`&.${tabClasses.selected}`]: {
            color: "#fff"
          }
        })
      })
    }
  },
  MuiStepConnector: {
    styleOverrides: {
      line: ({ theme }) => ({
        borderTop: "1px solid",
        borderColor: (theme.vars || theme).palette.divider,
        flex: 1,
        borderRadius: "99px"
      })
    }
  },
  MuiStepIcon: {
    styleOverrides: {
      root: ({ theme }) => ({
        color: "transparent",
        border: `1px solid ${gray[400]}`,
        width: 12,
        height: 12,
        borderRadius: "50%",
        "& text": {
          display: "none"
        },
        "&.Mui-active": {
          border: "none",
          color: (theme.vars || theme).palette.primary.main
        },
        "&.Mui-completed": {
          border: "none",
          color: (theme.vars || theme).palette.success.main
        },
        ...theme.applyStyles("dark", {
          border: `1px solid ${gray[700]}`,
          "&.Mui-active": {
            border: "none",
            color: (theme.vars || theme).palette.primary.light
          },
          "&.Mui-completed": {
            border: "none",
            color: (theme.vars || theme).palette.success.light
          }
        }),
        variants: [
          {
            props: { completed: true },
            style: {
              width: 12,
              height: 12
            }
          }
        ]
      })
    }
  },
  MuiStepLabel: {
    styleOverrides: {
      label: ({ theme }) => ({
        "&.Mui-completed": {
          opacity: 0.6,
          ...theme.applyStyles("dark", { opacity: 0.5 })
        }
      })
    }
  }
};

// prepared-source/shared-theme/customizations/surfaces.js

var surfacesCustomizations = {
  MuiAccordion: {
    defaultProps: {
      elevation: 0,
      disableGutters: true
    },
    styleOverrides: {
      root: ({ theme }) => ({
        padding: 4,
        overflow: "clip",
        backgroundColor: (theme.vars || theme).palette.background.default,
        border: "1px solid",
        borderColor: (theme.vars || theme).palette.divider,
        ":before": {
          backgroundColor: "transparent"
        },
        "&:not(:last-of-type)": {
          borderBottom: "none"
        },
        "&:first-of-type": {
          borderTopLeftRadius: (theme.vars || theme).shape.borderRadius,
          borderTopRightRadius: (theme.vars || theme).shape.borderRadius
        },
        "&:last-of-type": {
          borderBottomLeftRadius: (theme.vars || theme).shape.borderRadius,
          borderBottomRightRadius: (theme.vars || theme).shape.borderRadius
        }
      })
    }
  },
  MuiAccordionSummary: {
    styleOverrides: {
      root: ({ theme }) => ({
        border: "none",
        borderRadius: 8,
        "&:hover": { backgroundColor: gray[50] },
        "&:focus-visible": { backgroundColor: "transparent" },
        ...theme.applyStyles("dark", {
          "&:hover": { backgroundColor: gray[800] }
        })
      })
    }
  },
  MuiAccordionDetails: {
    styleOverrides: {
      root: { mb: 20, border: "none" }
    }
  },
  MuiPaper: {
    defaultProps: {
      elevation: 0
    }
  },
  MuiCard: {
    styleOverrides: {
      root: ({ theme }) => {
        return {
          padding: 16,
          gap: 16,
          transition: "all 100ms ease",
          backgroundColor: gray[50],
          borderRadius: (theme.vars || theme).shape.borderRadius,
          border: `1px solid ${(theme.vars || theme).palette.divider}`,
          boxShadow: "none",
          ...theme.applyStyles("dark", {
            backgroundColor: gray[800]
          }),
          variants: [
            {
              props: {
                variant: "outlined"
              },
              style: {
                border: `1px solid ${(theme.vars || theme).palette.divider}`,
                boxShadow: "none",
                background: "hsl(0, 0%, 100%)",
                ...theme.applyStyles("dark", {
                  background: alpha6(gray[900], 0.4)
                })
              }
            }
          ]
        };
      }
    }
  },
  MuiCardContent: {
    styleOverrides: {
      root: {
        padding: 0,
        "&:last-child": { paddingBottom: 0 }
      }
    }
  },
  MuiCardHeader: {
    styleOverrides: {
      root: {
        padding: 0
      }
    }
  },
  MuiCardActions: {
    styleOverrides: {
      root: {
        padding: 0
      }
    }
  }
};

// prepared-source/shared-theme/AppTheme.js
function AppTheme(props) {
  const { children, disableCustomTheme, themeComponents } = props;
  const theme = React6.useMemo(() => {
    return disableCustomTheme ? {} : createTheme2({
      // For more details about CSS variables configuration, see https://mui.com/material-ui/customization/css-theme-variables/configuration/
      cssVariables: {
        colorSchemeSelector: "data-mui-color-scheme",
        cssVarPrefix: "template"
      },
      colorSchemes,
      // Recently added in v6 for building light & dark mode app, see https://mui.com/material-ui/customization/palette/#color-schemes
      typography,
      shadows,
      shape,
      components: {
        ...inputsCustomizations,
        ...dataDisplayCustomizations,
        ...feedbackCustomizations,
        ...navigationCustomizations,
        ...surfacesCustomizations,
        ...themeComponents
      }
    });
  }, [disableCustomTheme, themeComponents]);
  if (disableCustomTheme) {
    return <React6.Fragment>{children}</React6.Fragment>;
  }
  return <ThemeProvider theme={theme} disableTransitionOnChange>
      {children}
    </ThemeProvider>;
}
AppTheme.propTypes = {
  children: PropTypes3.node,
  /**
   * This is for the docs site. You can ignore it or remove it.
   */
  disableCustomTheme: PropTypes3.bool,
  themeComponents: PropTypes3.object
};
var AppTheme_default = AppTheme;

// prepared-source/shared-theme/ColorModeIconDropdown.js








function ColorModeIconDropdown(props) {
  const { mode, systemMode, setMode } = useColorScheme();
  const [anchorEl, setAnchorEl] = React7.useState(null);
  const open = Boolean(anchorEl);
  const handleClick = (event) => {
    setAnchorEl(event.currentTarget);
  };
  const handleClose = () => {
    setAnchorEl(null);
  };
  const handleMode = (targetMode) => () => {
    setMode(targetMode);
    handleClose();
  };
  if (!mode) {
    return <Box3
      data-screenshot="toggle-mode"
      sx={(theme) => ({
        verticalAlign: "bottom",
        display: "inline-flex",
        width: "2.25rem",
        height: "2.25rem",
        borderRadius: (theme.vars || theme).shape.borderRadius,
        border: "1px solid",
        borderColor: (theme.vars || theme).palette.divider
      })}
    />;
  }
  const resolvedMode = systemMode || mode;
  const icon = {
    light: <LightModeIcon />,
    dark: <DarkModeIcon />
  }[resolvedMode];
  return <React7.Fragment>
      <IconButton2
    data-screenshot="toggle-mode"
    onClick={handleClick}
    disableRipple
    size="small"
    aria-controls={open ? "color-scheme-menu" : void 0}
    aria-haspopup="true"
    aria-expanded={open ? "true" : void 0}
    {...props}
  >
        {icon}
      </IconButton2>
      <Menu
    anchorEl={anchorEl}
    id="account-menu"
    open={open}
    onClose={handleClose}
    onClick={handleClose}
    slotProps={{
      paper: {
        variant: "outlined",
        elevation: 0,
        sx: {
          my: "4px"
        }
      }
    }}
    transformOrigin={{ horizontal: "right", vertical: "top" }}
    anchorOrigin={{ horizontal: "right", vertical: "bottom" }}
  >
        <MenuItem selected={mode === "system"} onClick={handleMode("system")}>
          System
        </MenuItem>
        <MenuItem selected={mode === "light"} onClick={handleMode("light")}>
          Light
        </MenuItem>
        <MenuItem selected={mode === "dark"} onClick={handleMode("dark")}>
          Dark
        </MenuItem>
      </Menu>
    </React7.Fragment>;
}

// prepared-source/checkout/Checkout.js
var steps = ["Shipping address", "Payment details", "Review your order"];
function getStepContent(step) {
  switch (step) {
    case 0:
      return <AddressForm />;
    case 1:
      return <PaymentForm />;
    case 2:
      return <Review />;
    default:
      throw new Error("Unknown step");
  }
}
function Checkout(props) {
  const [activeStep, setActiveStep] = React8.useState(0);
  const handleNext = () => {
    setActiveStep(activeStep + 1);
  };
  const handleBack = () => {
    setActiveStep(activeStep - 1);
  };
  return <AppTheme_default {...props}>
      <CssBaseline enableColorScheme />
      <Box4 data-spec="checkout-theme" sx={{ position: "fixed", top: "1rem", right: "1rem" }}>
        <ColorModeIconDropdown />
      </Box4>

      <Grid3
    container
    sx={{
      height: {
        xs: "100%",
        sm: "calc(100dvh - var(--template-frame-height, 0px))"
      },
      mt: {
        xs: 4,
        sm: 0
      }
    }}
  >
        <Grid3
    data-spec="checkout-summary"
    size={{ xs: 12, sm: 5, lg: 4 }}
    sx={{
      display: { xs: "none", md: "flex" },
      flexDirection: "column",
      backgroundColor: "background.paper",
      borderRight: { sm: "none", md: "1px solid" },
      borderColor: { sm: "none", md: "divider" },
      alignItems: "start",
      pt: 16,
      px: 10,
      gap: 4
    }}
  >
          <SitemarkIcon />
          <Box4
    sx={{
      display: "flex",
      flexDirection: "column",
      flexGrow: 1,
      width: "100%",
      maxWidth: 500
    }}
  >
            <Info_default totalPrice={activeStep >= 2 ? "$144.97" : "$134.98"} />
          </Box4>
        </Grid3>
        <Grid3
    data-spec="checkout-main"
    size={{ sm: 12, md: 7, lg: 8 }}
    sx={{
      display: "flex",
      flexDirection: "column",
      maxWidth: "100%",
      width: "100%",
      backgroundColor: { xs: "transparent", sm: "background.default" },
      alignItems: "start",
      pt: { xs: 0, sm: 16 },
      px: { xs: 2, sm: 10 },
      gap: { xs: 4, md: 8 }
    }}
  >
          <Box4
    sx={{
      display: "flex",
      justifyContent: { sm: "space-between", md: "flex-end" },
      alignItems: "center",
      width: "100%",
      maxWidth: { sm: "100%", md: 600 }
    }}
  >
            <Box4
    sx={{
      display: { xs: "none", md: "flex" },
      flexDirection: "column",
      justifyContent: "space-between",
      alignItems: "flex-end",
      flexGrow: 1
    }}
  >
              <Stepper
    id="desktop-stepper"
    data-spec="checkout-stepper"
    activeStep={activeStep}
    sx={{ width: "100%", height: 40 }}
  >
                {steps.map((label) => <Step
    sx={{ ":first-child": { pl: 0 }, ":last-child": { pr: 0 } }}
    key={label}
  >
                    <StepLabel>{label}</StepLabel>
                  </Step>)}
              </Stepper>
            </Box4>
          </Box4>
          <Card2 sx={{ display: { xs: "flex", md: "none" }, width: "100%" }}>
            <CardContent2
    sx={{
      display: "flex",
      width: "100%",
      alignItems: "center",
      justifyContent: "space-between"
    }}
  >
              <div>
                <Typography4 variant="subtitle2" gutterBottom>
                  Selected products
                </Typography4>
                <Typography4 variant="body1">
                  {activeStep >= 2 ? "$144.97" : "$134.98"}
                </Typography4>
              </div>
              <InfoMobile_default totalPrice={activeStep >= 2 ? "$144.97" : "$134.98"} />
            </CardContent2>
          </Card2>
          <Box4
    sx={{
      display: "flex",
      flexDirection: "column",
      flexGrow: 1,
      width: "100%",
      maxWidth: { sm: "100%", md: 600 },
      maxHeight: "720px",
      gap: { xs: 5, md: "none" }
    }}
  >
            <Stepper
    id="mobile-stepper"
    activeStep={activeStep}
    alternativeLabel
    sx={{ display: { sm: "flex", md: "none" } }}
  >
              {steps.map((label) => <Step
    sx={{
      ":first-child": { pl: 0 },
      ":last-child": { pr: 0 },
      "& .MuiStepConnector-root": { top: { xs: 6, sm: 12 } }
    }}
    key={label}
  >
                  <StepLabel
    sx={{ ".MuiStepLabel-labelContainer": { maxWidth: "70px" } }}
  >
                    {label}
                  </StepLabel>
                </Step>)}
            </Stepper>
            {activeStep === steps.length ? <Stack3 spacing={2}>
                <Typography4 variant="h1">📦</Typography4>
                <Typography4 variant="h5">Thank you for your order!</Typography4>
                <Typography4 variant="body1" sx={{ color: "text.secondary" }}>
                  Your order number is
                  <strong>&nbsp;#140396</strong>. We have emailed your order
                  confirmation and will update you once its shipped.
                </Typography4>
                <Button2
    variant="contained"
    sx={{ alignSelf: "start", width: { xs: "100%", sm: "auto" } }}
  >
                  Go to my orders
                </Button2>
              </Stack3> : <React8.Fragment>
                <div data-spec="checkout-content">{getStepContent(activeStep)}</div>
                <Box4
    data-spec="checkout-actions"
    sx={[
      {
        display: "flex",
        flexDirection: { xs: "column-reverse", sm: "row" },
        alignItems: "end",
        flexGrow: 1,
        gap: 1,
        pb: { xs: 12, sm: 0 },
        mt: { xs: 2, sm: 0 },
        mb: "60px"
      },
      activeStep !== 0 ? { justifyContent: "space-between" } : { justifyContent: "flex-end" }
    ]}
  >
                  {activeStep !== 0 && <Button2
    startIcon={<ChevronLeftRoundedIcon />}
    onClick={handleBack}
    variant="text"
    sx={{ display: { xs: "none", sm: "flex" } }}
  >
                      Previous
                    </Button2>}
                  {activeStep !== 0 && <Button2
    startIcon={<ChevronLeftRoundedIcon />}
    onClick={handleBack}
    variant="outlined"
    fullWidth
    sx={{ display: { xs: "flex", sm: "none" } }}
  >
                      Previous
                    </Button2>}
                  <Button2
    variant="contained"
    endIcon={<ChevronRightRoundedIcon />}
    onClick={handleNext}
    sx={{ width: { xs: "100%", sm: "fit-content" } }}
  >
                    {activeStep === steps.length - 1 ? "Place order" : "Next"}
                  </Button2>
                </Box4>
              </React8.Fragment>}
          </Box4>
        </Grid3>
      </Grid3>
    </AppTheme_default>;
}
export {
  Checkout as default
};
