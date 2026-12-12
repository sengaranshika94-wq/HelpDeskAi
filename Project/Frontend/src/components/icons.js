import { createElement } from "react";
import { HugeiconsIcon } from "@hugeicons/react";
import InboxIcon from "@hugeicons/core-free-icons/InboxIcon";
import RefreshIcon from "@hugeicons/core-free-icons/RefreshIcon";
import Search01Icon from "@hugeicons/core-free-icons/Search01Icon";
import Attachment01Icon from "@hugeicons/core-free-icons/Attachment01Icon";
import Menu01Icon from "@hugeicons/core-free-icons/Menu01Icon";
import Mail01Icon from "@hugeicons/core-free-icons/Mail01Icon";
import AiMagicIcon from "@hugeicons/core-free-icons/AiMagicIcon";
import ArrowLeft02Icon from "@hugeicons/core-free-icons/ArrowLeft02Icon";
import CustomerService01Icon from "@hugeicons/core-free-icons/CustomerService01Icon";
import Moon02Icon from "@hugeicons/core-free-icons/Moon02Icon";
import Sun03Icon from "@hugeicons/core-free-icons/Sun03Icon";
import Clock01Icon from "@hugeicons/core-free-icons/Clock01Icon";
import CheckmarkCircle02Icon from "@hugeicons/core-free-icons/CheckmarkCircle02Icon";
import Activity01Icon from "@hugeicons/core-free-icons/Activity01Icon";
import ChartBarLineIcon from "@hugeicons/core-free-icons/ChartBarLineIcon";
import UserGroupIcon from "@hugeicons/core-free-icons/UserGroupIcon";
import BookOpen01Icon from "@hugeicons/core-free-icons/BookOpen01Icon";
import Settings04Icon from "@hugeicons/core-free-icons/Settings04Icon";
import BubbleChatIcon from "@hugeicons/core-free-icons/BubbleChatIcon";
import Settings01Icon from "@hugeicons/core-free-icons/Settings01Icon";
import Logout03Icon from "@hugeicons/core-free-icons/Logout03Icon";
import ArrowRight02Icon from "@hugeicons/core-free-icons/ArrowRight02Icon";
import AnalyticsUpIcon from "@hugeicons/core-free-icons/AnalyticsUpIcon";
import Tick02Icon from "@hugeicons/core-free-icons/Tick02Icon";
import ArrowDown01Icon from "@hugeicons/core-free-icons/ArrowDown01Icon";
import LanguageCircleIcon from "@hugeicons/core-free-icons/LanguageCircleIcon";
import PlayIcon from "@hugeicons/core-free-icons/PlayIcon";
import Cancel01Icon from "@hugeicons/core-free-icons/Cancel01Icon";

function glyph(icon) {
  return function Glyph(props) {
    return createElement(HugeiconsIcon, {
      icon, size: 24, strokeWidth: 1.8, "aria-hidden": true, ...props,
    });
  };
}

export const Inbox = glyph(InboxIcon);
export const RefreshCw = glyph(RefreshIcon);
export const Search = glyph(Search01Icon);
export const Paperclip = glyph(Attachment01Icon);
export const Menu = glyph(Menu01Icon);
export const Mail = glyph(Mail01Icon);
export const Sparkles = glyph(AiMagicIcon);
export const ArrowLeft = glyph(ArrowLeft02Icon);
export const Headset = glyph(CustomerService01Icon);
export const Moon = glyph(Moon02Icon);
export const Sun = glyph(Sun03Icon);
export const Clock3 = glyph(Clock01Icon);
export const CircleCheck = glyph(CheckmarkCircle02Icon);
export const Activity = glyph(Activity01Icon);
export const ChartColumn = glyph(ChartBarLineIcon);
export const Users = glyph(UserGroupIcon);
export const BookOpen = glyph(BookOpen01Icon);
export const SlidersHorizontal = glyph(Settings04Icon);
export const MessagesSquare = glyph(BubbleChatIcon);
export const Settings = glyph(Settings01Icon);
export const LogOut = glyph(Logout03Icon);
export const ArrowRight = glyph(ArrowRight02Icon);
export const ChartNoAxesCombined = glyph(AnalyticsUpIcon);
export const Check = glyph(Tick02Icon);
export const ChevronDown = glyph(ArrowDown01Icon);
export const Languages = glyph(LanguageCircleIcon);
export const Play = glyph(PlayIcon);
export const X = glyph(Cancel01Icon);
