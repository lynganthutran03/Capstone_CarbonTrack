import type { Messages } from "../../types";
import common from "./common";
import nav from "./nav";
import auth from "./auth";
import settings from "./settings";
import home from "./home";
import history from "./history";
import challenges from "./challenges";
import community from "./community";
import recommendations from "./recommendations";
import admin from "./admin";
import errors from "./errors";
import notifications from "./notifications";
import report from "./report";

const vi: Messages = {
  ...common,
  ...nav,
  ...auth,
  ...settings,
  ...home,
  ...history,
  ...challenges,
  ...community,
  ...recommendations,
  ...admin,
  ...errors,
  ...notifications,
  ...report,
};

export default vi;
