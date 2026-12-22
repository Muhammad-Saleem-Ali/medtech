"use client";

import Link from "next/link";
import { MapPin, Package, ShoppingCart, UserRound } from "lucide-react";
import { useState, type KeyboardEvent, type ReactNode } from "react";
import { LinkFeedback } from "@/components/ui/LinkFeedback";
import { accountTabHref, accountTabs, type AccountTab } from "@/lib/shop/model";

const tabs = {
  profile: { title: "Profile", icon: UserRound },
  orders: { title: "Orders", icon: Package },
  addresses: { title: "Addresses", icon: MapPin },
  cart: { title: "Cart", icon: ShoppingCart },
};

export function AccountTabs({ selected, children }: { selected: AccountTab; children: ReactNode }) {
  const [focused, setFocused] = useState<AccountTab | null>(null);

  function moveFocus(event: KeyboardEvent<HTMLAnchorElement>, index: number) {
    if (event.key === " ") {
      event.preventDefault();
      event.currentTarget.click();
      return;
    }

    const last = accountTabs.length - 1;
    const shortcuts: Record<string, number> = {
      ArrowUp: (index + last) % accountTabs.length,
      ArrowDown: (index + 1) % accountTabs.length,
      Home: 0,
      End: last,
    };
    const nextIndex = shortcuts[event.key];
    if (typeof nextIndex !== "number") return;

    event.preventDefault();
    document.getElementById(`account-tab-${accountTabs[nextIndex]}`)?.focus();
  }

  return (
    <div className="section shell account-dashboard shop-section">
      <div className="shop-panel account-nav" role="tablist" aria-label="My account" aria-orientation="vertical"
        onBlur={(event) => { if (!event.currentTarget.contains(event.relatedTarget)) setFocused(null); }}>
        {accountTabs.map((tab, index) => {
          const { title, icon: Icon } = tabs[tab];
          return (
            <Link key={tab} id={`account-tab-${tab}`} role="tab" href={accountTabHref(tab)} scroll={false} prefetch={false}
              aria-selected={tab === selected} aria-controls={`account-panel-${tab}`} tabIndex={(focused ?? selected) === tab ? 0 : -1}
              onFocus={() => setFocused(tab)} onKeyDown={(event) => moveFocus(event, index)}>
              <LinkFeedback><Icon size={19} aria-hidden="true" /></LinkFeedback>{title}
            </Link>
          );
        })}
      </div>
      <div className="account-content">
        {accountTabs.map((tab) => (
          <div key={tab} id={`account-panel-${tab}`} role="tabpanel" aria-labelledby={`account-tab-${tab}`}
            hidden={tab !== selected} tabIndex={tab === selected ? 0 : -1}>
            {tab === selected && children}
          </div>
        ))}
      </div>
    </div>
  );
}
