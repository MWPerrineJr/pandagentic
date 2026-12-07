import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import App from "./App";
import { legalDocuments } from "@/data/legal";
import { dashboards, rag, workflows } from "@/data/site";

// jsdom does not implement scrolling.
const scrollTo = vi.fn();
const scrollIntoView = vi.fn();
window.scrollTo = scrollTo;
Element.prototype.scrollIntoView = scrollIntoView;

beforeEach(() => {
  scrollTo.mockClear();
  scrollIntoView.mockClear();
});

function renderAt(path: string) {
  window.history.pushState({}, "", path);
  return render(<App />);
}

describe("application routes", () => {
  it.each([
    ["/", "Pandagentic"],
    ["/about", "Michael Perrine"],
    ["/mission", "Why Pandagentic exists"],
    ["/experience", "Career history"],
    ["/projects", "Work in the open, and work we do"],
    ["/dashboard", "Live dashboards"],
    ["/rag", "Answers grounded in your documents"],
    ["/workflows", "Autonomous workflows"],
    ["/saas", "SaaS applications"],
    ["/contact", "Let’s talk about the work"],
    ["/legal", "Terms, privacy, and data protection"],
  ])("renders %s", (path, heading) => {
    renderAt(path);

    expect(screen.getByRole("heading", { level: 1, name: heading })).toBeInTheDocument();
  });

  it("renders the not-found page for an unknown route", () => {
    renderAt("/missing");

    expect(screen.getByRole("heading", { name: "Page not found" })).toBeInTheDocument();
  });
});

describe("navigation and contact", () => {
  it("opens the mobile menu and navigates to contact", async () => {
    const user = userEvent.setup();
    renderAt("/");

    await user.click(screen.getByRole("button", { name: "Open menu" }));
    const mobileNavigation = screen.getByRole("navigation", { name: "Mobile navigation" });
    await user.click(within(mobileNavigation).getByRole("link", { name: "Contact" }));

    expect(screen.getByRole("heading", { name: "Let’s talk about the work" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Open menu" })).toBeInTheDocument();
  });

  it("exposes required contact fields with the correct input types", () => {
    renderAt("/contact");

    expect(screen.getByLabelText("Name")).toBeRequired();
    expect(screen.getByLabelText("Email")).toHaveAttribute("type", "email");
    expect(screen.getByLabelText("Message")).toBeRequired();
  });

  it("opens the legal page from the footer, scrolled to the top", async () => {
    const user = userEvent.setup();
    renderAt("/");

    await user.click(screen.getByRole("link", { name: "Terms & Privacy" }));

    for (const doc of legalDocuments) {
      expect(screen.getByRole("heading", { level: 2, name: doc.title })).toBeInTheDocument();
    }
    expect(scrollTo).toHaveBeenCalledWith({ top: 0, behavior: "instant" });

    await user.click(screen.getByRole("link", { name: "Privacy Policy" }));
    expect(scrollIntoView.mock.contexts[0]).toHaveAttribute("id", "privacy");
  });

  it("links the contact form to the legal page without losing the draft", () => {
    renderAt("/contact");

    const link = screen.getByRole("link", { name: /data protection notice/ });
    expect(link).toHaveAttribute("href", "/legal");
    expect(link).toHaveAttribute("target", "_blank");
  });

  it("opens the digital assistant from any page", async () => {
    const user = userEvent.setup();
    renderAt("/projects");

    await user.click(screen.getByRole("button", { name: "Open digital assistant" }));

    expect(screen.getByText("Digital assistant")).toBeInTheDocument();
    expect(screen.getByTitle("Pandagentic digital assistant")).toHaveAttribute(
      "src",
      "https://mestico01-my-twin.hf.space",
    );
    expect(screen.getByRole("link", { name: /Open assistant in a new tab/ })).toHaveAttribute(
      "href",
      "https://huggingface.co/spaces/mestico01/my_twin",
    );
  });

  it("shows each Streamlit dashboard with a live link", () => {
    renderAt("/dashboard");

    for (const item of dashboards) {
      expect(screen.getByRole("heading", { level: 2, name: item.title })).toBeInTheDocument();
      const liveLinks = screen
        .getAllByRole("link", { name: /open live dashboard/i })
        .filter((link) => link.getAttribute("href") === item.href);
      expect(liveLinks.length).toBeGreaterThan(0);
      for (const link of liveLinks) {
        expect(link).toHaveAttribute("target", "_blank");
      }
    }
  });

  it("shows the RAG assistant with live and source links", async () => {
    const user = userEvent.setup();
    renderAt("/rag");

    expect(screen.getByRole("heading", { level: 2, name: rag.title })).toBeInTheDocument();
    for (const link of screen.getAllByRole("link", { name: /open live assistant/i })) {
      expect(link).toHaveAttribute("href", "https://data-science-library.streamlit.app/");
      expect(link).toHaveAttribute("target", "_blank");
    }
    expect(screen.getByRole("link", { name: /view source/i })).toHaveAttribute(
      "href",
      "https://github.com/MWPerrineJr/datascience-rag",
    );

    await user.click(screen.getByRole("button", { name: /try it here/i }));
    expect(screen.getByTitle(rag.title)).toHaveAttribute(
      "src",
      "https://data-science-library.streamlit.app/?embed=true",
    );
  });

  it("lists each autonomous n8n workflow", () => {
    renderAt("/workflows");

    for (const workflow of workflows) {
      expect(screen.getByRole("heading", { name: workflow.title })).toBeInTheDocument();
    }

    expect(screen.getByRole("link", { name: /open translation form/i })).toHaveAttribute(
      "href",
      "https://mperrine.app.n8n.cloud/form/8634e9aa-4cab-41be-96f4-c08391c66a72",
    );
  });

  it("links the SaaS page to The Standing Chair", () => {
    renderAt("/saas");

    const liveLinks = screen.getAllByRole("link", { name: /open live app/i });
    expect(liveLinks.length).toBeGreaterThan(0);
    for (const link of liveLinks) {
      expect(link).toHaveAttribute("href", "https://thestandingchair.com/");
      expect(link).toHaveAttribute("target", "_blank");
    }
  });
});
