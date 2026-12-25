import { spokenLabel } from "../spokenLabel";

it("puts one full stop between the parts, whether or not they bring their own", () => {
    expect(spokenLabel("One chicken rice, take away.", "Ordering food")).toBe(
        "One chicken rice, take away. Ordering food",
    );
    expect(spokenLabel("platform", "where you wait")).toBe("platform. where you wait");
});

it("keeps a question a question, and knows a sentence that ends in another script", () => {
    expect(spokenLabel("Can you help me?", "Asking staff")).toBe("Can you help me? Asking staff");
    expect(spokenLabel("यह बंद है।", "Closed")).toBe("यह बंद है। Closed");
});

it("leaves out parts that are not there", () => {
    expect(spokenLabel("Taking the MRT", null, "", undefined, "Done")).toBe("Taking the MRT. Done");
});
