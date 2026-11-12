import { fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

import { DetailOverlay } from "./DetailOverlay";

const handleBack = jest.fn();

const props = {
  title: "Project 1",
  url: "https://example.com/1",
  handleBack,
};

const showModalMock = jest.fn(function (this: HTMLDialogElement) {
  this.open = true;
});

const closeMock = jest.fn(function (this: HTMLDialogElement) {
  this.open = false;
});

const originalShowModal = Object.getOwnPropertyDescriptor(HTMLDialogElement.prototype, "showModal");
const originalClose = Object.getOwnPropertyDescriptor(HTMLDialogElement.prototype, "close");

beforeAll(() => {
  Object.defineProperty(HTMLDialogElement.prototype, "showModal", {
    configurable: true,
    value: showModalMock,
  });
  Object.defineProperty(HTMLDialogElement.prototype, "close", {
    configurable: true,
    value: closeMock,
  });
});

afterAll(() => {
  if (originalShowModal) {
    Object.defineProperty(HTMLDialogElement.prototype, "showModal", originalShowModal);
  } else {
    Reflect.deleteProperty(HTMLDialogElement.prototype, "showModal");
  }

  if (originalClose) {
    Object.defineProperty(HTMLDialogElement.prototype, "close", originalClose);
  } else {
    Reflect.deleteProperty(HTMLDialogElement.prototype, "close");
  }
});

describe("DetailOverlay", () => {
  beforeEach(() => {
    handleBack.mockClear();
    showModalMock.mockClear();
    closeMock.mockClear();
  });

  test("表示時にモーダルとして開く", () => {
    render(<DetailOverlay {...props} />);

    expect(screen.getByRole("dialog", { name: "Project 1" })).toHaveAttribute("open");
    expect(showModalMock).toHaveBeenCalledTimes(1);
  });

  test("作品タイトルとリンク先が正しい", () => {
    render(<DetailOverlay {...props} />);

    const link = screen.getByRole("link", { name: "Project 1" });
    expect(link).toHaveAttribute("href", "https://example.com/1");
    expect(link).toHaveAttribute("target", "_blank");
    expect(link).toHaveAttribute("rel", "noreferrer");
  });

  test("戻るボタンが表示される", () => {
    render(<DetailOverlay {...props} />);

    expect(screen.getByRole("button", { name: "[back]" })).toBeInTheDocument();
  });

  test("戻るボタンをクリックするとhandleBackが1回呼ばれる", async () => {
    const user = userEvent.setup();
    render(<DetailOverlay {...props} />);

    await user.click(screen.getByRole("button", { name: "[back]" }));
    expect(handleBack).toHaveBeenCalledTimes(1);
  });

  test("戻るボタンをEnterで操作できる", async () => {
    const user = userEvent.setup();
    render(<DetailOverlay {...props} />);

    const button = screen.getByRole("button", { name: "[back]" });
    button.focus();
    await user.keyboard("{Enter}");

    expect(handleBack).toHaveBeenCalledTimes(1);
  });

  test("cancelイベントでhandleBackを呼び、ブラウザの標準終了を取り消す", () => {
    render(<DetailOverlay {...props} />);

    const event = new Event("cancel", { cancelable: true });
    fireEvent(screen.getByRole("dialog"), event);

    expect(handleBack).toHaveBeenCalledTimes(1);
    expect(event.defaultPrevented).toBe(true);
  });

  test("背景クリックではhandleBackを呼ばない", () => {
    render(<DetailOverlay {...props} />);

    fireEvent.click(screen.getByRole("dialog"));
    expect(handleBack).not.toHaveBeenCalled();
  });

  test("アンマウント時にdialogを閉じる", () => {
    const { unmount } = render(<DetailOverlay {...props} />);
    unmount();

    expect(closeMock).toHaveBeenCalledTimes(1);
  });

  test("urlがない場合は作品タイトルがspanタグで表示される", () => {
    render(<DetailOverlay {...props} url={undefined} />);

    const title = screen.getByText("Project 1");

    expect(title.tagName).toBe("SPAN");
    expect(title).not.toHaveClass("cursor-pointer");
    expect(screen.queryByRole("link", { name: "Project 1" })).not.toBeInTheDocument();
  });

  test("URLがない場合もダイアログに作品タイトルが設定される", () => {
    render(<DetailOverlay {...props} url={undefined} />);

    expect(screen.getByRole("dialog", { name: "Project 1" })).toBeInTheDocument();
  });
});
