const test = require("node:test");
const assert = require("node:assert/strict");
const adminController = require("../controllers/adminController");
const Branch = require("../models/branchModel");
const User = require("../models/userModel");

const userId = "507f1f77bcf86cd799439012";
const branchId = "507f1f77bcf86cd799439013";

const withModelStubs = async (stubs, run) => {
    const originals = {
        findById: User.findById,
        findByIdAndUpdate: User.findByIdAndUpdate,
        branchFindOne: Branch.findOne,
        branchUpdateOne: Branch.updateOne,
    };

    Object.assign(User, {
        findById: stubs.findById,
        findByIdAndUpdate: stubs.findByIdAndUpdate,
    });
    Object.assign(Branch, {
        findOne: stubs.branchFindOne,
        updateOne: stubs.branchUpdateOne,
    });

    try {
        await run();
    } finally {
        User.findById = originals.findById;
        User.findByIdAndUpdate = originals.findByIdAndUpdate;
        Branch.findOne = originals.branchFindOne;
        Branch.updateOne = originals.branchUpdateOne;
    }
};

const makeResponse = () => ({
    statusCode: 200,
    body: null,
    status(code) {
        this.statusCode = code;
        return this;
    },
    json(body) {
        this.body = body;
        return this;
    },
});

const invokeRoleUpdate = (role, branch, response) =>
    adminController.updateUserRole(
        { params: { userId }, body: { role, branch } },
        response,
        (error) => {
            throw error;
        },
    );

test("admin role updates validate branch assignments and synchronize branch managers", async (t) => {
    await t.test("requires a branch for tailor and manager roles", async () => {
        const response = makeResponse();
        await withModelStubs(
            {
                findById: async () => ({ _id: userId, role: "customer" }),
                branchFindOne: () => {
                    throw new Error("Branch lookup should not happen without a valid branch ID");
                },
            },
            async () => {
                await invokeRoleUpdate("tailor", undefined, response);
            },
        );

        assert.equal(response.statusCode, 400);
        assert.match(response.body.message, /active branch/i);
    });

    await t.test("assigns a branch manager and links them to the branch", async () => {
        const response = makeResponse();
        let savedUserUpdate;
        const branchUpdates = [];
        await withModelStubs(
            {
                findById: async () => ({ _id: userId, role: "customer" }),
                findByIdAndUpdate: (_id, update) => {
                    savedUserUpdate = update;
                    return {
                        populate: async () => ({
                            _id: userId,
                            role: update.$set.role,
                            branch: { _id: branchId, name: "Connaught Place", code: "del-cp-01" },
                        }),
                    };
                },
                branchFindOne: () => ({
                    select: async () => ({ _id: branchId, manager: null }),
                }),
                branchUpdateOne: async (...args) => {
                    branchUpdates.push(args);
                    return { modifiedCount: 1 };
                },
            },
            async () => {
                await invokeRoleUpdate("branch-manager", branchId, response);
            },
        );

        assert.equal(response.statusCode, 200);
        assert.deepEqual(savedUserUpdate, { $set: { role: "branch-manager", branch: branchId } });
        assert.deepEqual(branchUpdates, [[
            { _id: branchId, isActive: true },
            { $set: { manager: userId } },
        ]]);
        assert.equal(response.body.data.user.role, "branch-manager");
    });

    await t.test("does not replace a branch's existing manager", async () => {
        const response = makeResponse();
        await withModelStubs(
            {
                findById: async () => ({ _id: userId, role: "customer" }),
                branchFindOne: () => ({
                    select: async () => ({ _id: branchId, manager: "507f1f77bcf86cd799439014" }),
                }),
            },
            async () => {
                await invokeRoleUpdate("branch-manager", branchId, response);
            },
        );

        assert.equal(response.statusCode, 409);
        assert.match(response.body.message, /already has a manager/i);
    });

    await t.test("releases a branch when a manager changes to a non-manager role", async () => {
        const response = makeResponse();
        let savedUserUpdate;
        const branchUpdates = [];
        await withModelStubs(
            {
                findById: async () => ({ _id: userId, role: "branch-manager", branch: branchId }),
                findByIdAndUpdate: (_id, update) => {
                    savedUserUpdate = update;
                    return {
                        populate: async () => ({ _id: userId, role: "customer" }),
                    };
                },
                branchUpdateOne: async (...args) => {
                    branchUpdates.push(args);
                    return { modifiedCount: 1 };
                },
            },
            async () => {
                await invokeRoleUpdate("customer", undefined, response);
            },
        );

        assert.equal(response.statusCode, 200);
        assert.deepEqual(savedUserUpdate, { $set: { role: "customer" }, $unset: { branch: 1 } });
        assert.deepEqual(branchUpdates, [[
            { _id: branchId, manager: userId },
            { $unset: { manager: 1 } },
        ]]);
    });
});
