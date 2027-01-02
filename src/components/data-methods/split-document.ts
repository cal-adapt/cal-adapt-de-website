import { Children, Fragment, isValidElement, type ReactElement, type ReactNode } from "react";

type HeadingElement = ReactElement<{ id?: string; children?: ReactNode }>;

interface DocumentSection {
  id: string;
  title: ReactNode;
  content: ReactNode[];
}

interface DocumentParts {
  /** What comes between the `h1` and the first `h2`. */
  intro: ReactNode[];
  sections: DocumentSection[];
  /** Elements of the footer type, whichever section they fall in. */
  footer: ReactNode[];
}

function isHeading(node: ReactNode, tag: "h1" | "h2"): node is HeadingElement {
  return isValidElement(node) && node.type === tag;
}

/** MDX passes its wrapper one unrendered element. Calling it gives the headings inside. */
export function openBody(children: ReactNode): ReactNode {
  if (isValidElement<object>(children) && typeof children.type === "function") {
    return (children.type as (props: object) => ReactNode)(children.props);
  }
  return children;
}

function flatten(children: ReactNode): ReactNode[] {
  return Children.toArray(children).flatMap((child) =>
    isValidElement<{ children?: ReactNode }>(child) && child.type === Fragment
      ? flatten(child.props.children)
      : [child]
  );
}

/** Splits a data methods page into its introduction and one section per `h2`, without the `h1`. */
export function splitDocument(children: ReactNode, footerType: unknown): DocumentParts {
  const parts: DocumentParts = { intro: [], sections: [], footer: [] };

  for (const child of flatten(children)) {
    if (isHeading(child, "h1")) continue;

    if (isHeading(child, "h2")) {
      const { id = "", children: title } = child.props;
      parts.sections.push({ id, title, content: [] });
    } else if (isValidElement(child) && child.type === footerType) {
      parts.footer.push(child);
    } else {
      (parts.sections.at(-1)?.content ?? parts.intro).push(child);
    }
  }

  return parts;
}
