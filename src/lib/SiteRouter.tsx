import { ReactNode, useLayoutEffect, useMemo, useState } from "react";
import { createBrowserHistory } from "@remix-run/router";
import { Router, createPath, parsePath, type Navigator, type To } from "react-router-dom";
import { isLocal, siteHref, toAppPath } from "./site";

/** A `to` value -> its address, with the query and hash kept. */
const hrefOf = (to: To) => {
  const { pathname = "/", search = "", hash = "" } = typeof to === "string" ? parsePath(to) : to;
  return { local: isLocal(pathname), href: createPath({ pathname: siteHref(pathname), search, hash }) };
};

/**
 * BrowserRouter that understands app paths (see site.ts). <Link to="/privacy"> renders the real
 * address of the page, and following it leaves for the other site when the page is not on this one.
 */
const SiteRouter = ({ children }: { children: ReactNode }) => {
  const [history] = useState(() => createBrowserHistory({ window, v5Compat: true }));
  const [current, setCurrent] = useState({ action: history.action, location: history.location });

  useLayoutEffect(() => history.listen(({ action, location }) => setCurrent({ action, location })), [history]);

  const navigator = useMemo<Navigator>(
    () => ({
      createHref: (to) => hrefOf(to).href,
      go: (delta) => history.go(delta),
      push: (to, state) => {
        const { local, href } = hrefOf(to);
        if (local) history.push(href, state);
        else window.location.assign(href);
      },
      replace: (to, state) => {
        const { local, href } = hrefOf(to);
        if (local) history.replace(href, state);
        else window.location.replace(href);
      },
    }),
    [history],
  );

  const location = useMemo(
    () => ({ ...current.location, pathname: toAppPath(current.location.pathname) }),
    [current.location],
  );

  return (
    <Router location={location} navigationType={current.action} navigator={navigator}>
      {children}
    </Router>
  );
};

export default SiteRouter;
