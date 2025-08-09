import { Controller, Get, Route, Tags } from "tsoa";

@Route("quotes")
@Tags("Quotes")
export class QuoteController extends Controller {
  @Get("/")
  public async getAll(): Promise<string[]> {
    return [
      "The only limit to our realization of tomorrow is our doubts of today.",
      "Do not wait to strike till the iron is hot; but make it hot by striking."
    ];
  }
}
