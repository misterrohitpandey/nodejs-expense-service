import mongoose from "mongoose";

mongoose.connect("mongodb://localhost:27017/expenseDB");

const expenseSchema = mongoose.Schema({
  name: String,
  amount: Number,
});

const Expense = mongoose.model("expense", expenseSchema);
export default Expense;
