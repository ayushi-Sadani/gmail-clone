"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
exports.Worker = void 0;
const path = __importStar(require("path"));
// NeDB relies on legacy util helpers removed in newer Node versions.
const utilCompat = require("util");
if (typeof utilCompat.isDate !== "function") {
    utilCompat.isDate = (value) => value instanceof Date;
}
if (typeof utilCompat.isRegExp !== "function") {
    utilCompat.isRegExp = (value) => value instanceof RegExp;
}
const Datastore = require("nedb");
class Worker {
    db;
    constructor() {
        this.db = new Datastore({
            filename: path.join(__dirname, "contacts.db"),
            autoload: true,
        });
    }
    listContacts() {
        return new Promise((inResolve, inReject) => {
            this.db.find({}, (inError, inDocs) => {
                if (inError) {
                    inReject(inError);
                }
                else {
                    inResolve(inDocs);
                }
            });
        });
    }
    addContact(inContact) {
        return new Promise((inResolve, inReject) => {
            this.db.insert(inContact, (inError, inNewDoc) => {
                if (inError) {
                    inReject(inError);
                }
                else {
                    inResolve(inNewDoc);
                }
            });
        });
    }
    deleteContact(inID) {
        return new Promise((inResolve, inReject) => {
            this.db.remove({ _id: inID }, {}, (inError, inNumRemoved) => {
                if (inError) {
                    inReject(inError);
                }
                else {
                    inResolve(String(inNumRemoved));
                }
            });
        });
    }
    updateContact(inContact) {
        return new Promise((inResolve, inReject) => {
            if (!inContact._id) {
                inReject(new Error("Contact _id is required"));
                return;
            }
            this.db.update({ _id: inContact._id }, { $set: { name: inContact.name, email: inContact.email } }, {}, (inError, inNumUpdated) => {
                if (inError) {
                    inReject(inError);
                    return;
                }
                if (inNumUpdated === 0) {
                    inReject(new Error("Contact not found"));
                    return;
                }
                this.db.findOne({ _id: inContact._id }, (inFindError, inUpdatedDoc) => {
                    if (inFindError) {
                        inReject(inFindError);
                    }
                    else {
                        inResolve(inUpdatedDoc);
                    }
                });
            });
        });
    }
}
exports.Worker = Worker;
//# sourceMappingURL=contacts.js.map