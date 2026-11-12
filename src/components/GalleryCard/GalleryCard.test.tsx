import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

import works1 from "@/assets/works/works1.webp";

import { GalleryCard } from "./GalleryCard";

const handleClick = jest.fn();

const args = {
  id: 1,
  title: "Project 1",
  src: works1,
  url: "https://example.com/1",
  handleClick: handleClick,
};

describe("GalleryCardのテスト", () => {
  beforeEach(() => {
    handleClick.mockClear();
    render(<GalleryCard {...args} />);
  });

  describe("作品情報の表示", () => {
    test("タイトルが正しく描画される", async () => {
      const title = screen.getByText("Project 1");

      expect(title).toBeInTheDocument();
    });

    test("作品画像が正しく描画される", () => {
      const galleryImage = screen.getByTestId("gallery-image");
      expect(galleryImage).toBeVisible();
    });
    test("矢印アイコンが正しく描画される", async () => {
      const arrowImage = screen.getByTestId("arrow-icon");

      expect(arrowImage).toBeInTheDocument();
      expect(arrowImage).toHaveAttribute("src", "/arrow-up-right.svg");
    });
  });

  describe("クリック処理", () => {
    test("カードを1回クリックすると、handleClick が正しい title と url を引数に1回呼び出される", async () => {
      const user = userEvent.setup();
      const button = screen.getByRole("button", {
        name: "Project 1の詳細を表示",
      });
      await user.click(button);

      expect(handleClick).toHaveBeenCalledTimes(1);
      expect(handleClick).toHaveBeenCalledWith("Project 1", "https://example.com/1");
    });

    test("Enterキーでカードを操作できる", async () => {
      const user = userEvent.setup();
      const button = screen.getByRole("button", {
        name: "Project 1の詳細を表示",
      });
      await user.tab();
      expect(button).toHaveFocus();

      await user.keyboard("{Enter}");

      expect(handleClick).toHaveBeenCalledTimes(1);
    });

    test("Spaceキーでカードを操作できる", async () => {
      const user = userEvent.setup();
      const button = screen.getByRole("button", {
        name: "Project 1の詳細を表示",
      });
      await user.tab();
      expect(button).toHaveFocus();

      await user.keyboard(" ");

      expect(handleClick).toHaveBeenCalledTimes(1);
    });
  });
});
