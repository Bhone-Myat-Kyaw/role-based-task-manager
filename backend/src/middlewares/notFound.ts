import type { RequestHandler } from "express";

const notFound: RequestHandler = (_, res) => {
  return res.status(404).send("Page not found.");
};

export default notFound;
