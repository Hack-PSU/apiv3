import { ValidationPipe } from "@nestjs/common";
import { PickType } from "@nestjs/swagger";
import { ApplicationStatus, Registration } from "./registration.entity";

class TextOptInBody extends PickType(Registration, ["textOptIn"] as const) {}

describe("Registration", () => {
  it("only writes the given fields when patching", () => {
    const patch = Registration.fromJson(
      { applicationStatus: ApplicationStatus.ACCEPTED },
      { patch: true },
    );

    expect(Object.keys(patch)).toEqual(["applicationStatus"]);
  });

  it("applies defaults to new registrations", () => {
    const registration = Registration.fromJson({}, { skipValidation: true });

    expect(registration.textOptIn).toBe(false);
    expect(registration.applicationStatus).toBe(ApplicationStatus.PENDING);
  });

  describe("textOptIn in a request body", () => {
    // Same options as POST /users/:id/register.
    const pipe = new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
      transformOptions: { enableImplicitConversion: true },
    });
    const parse = async (body: object) =>
      (await pipe.transform(body, { type: "body", metatype: TextOptInBody }))
        .textOptIn;

    it.each([
      [{ textOptIn: true }, true],
      [{ textOptIn: "true" }, true],
      [{ textOptIn: false }, false],
      [{ textOptIn: "false" }, false],
      [{ textOptIn: null }, false],
      [{}, false],
    ])("reads %j as %s", async (body, expected) => {
      expect(await parse(body)).toBe(expected);
    });

    it("rejects anything else", async () => {
      await expect(parse({ textOptIn: "no" })).rejects.toThrow();
    });
  });
});
