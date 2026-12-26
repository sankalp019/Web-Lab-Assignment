# Code and output

## [webassignment.html](webassignment.html)

```html
<!DOCTYPE html>
<html lang="en">

<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Student Registration Form</title>
</head>

<body>

    <h1>Student Registration Form</h1>

    <form>

        <fieldset>
            <legend>Personal Details</legend>

            <label>Full Name:</label>
            <input type="text" name="name"
            placeholder="Enter your name"
            required minlength="3">
            <br><br>

            <label>Email:</label>
            <input type="email" name="email"
            placeholder="Enter your email"
            required>
            <br><br>

            <label>Password:</label>
            <input type="password" name="password"
            placeholder="Enter password"
            required minlength="8">
            <br><br>

            <label>Phone Number:</label>
            <input type="tel" name="phone"
            pattern="[0-9]{10}"
            placeholder="Enter 10 digit number"
            required>
            <br><br>

            <label>Date of Birth:</label>
            <input type="date" name="dob" required>
            <br><br>

            <label>Gender:</label>
            <input type="radio" name="gender" value="Male" required> Male
            <input type="radio" name="gender" value="Female"> Female
            <input type="radio" name="gender" value="Other"> Other
            <br><br>

            <label>Select Course:</label>
            <select name="course" required>
                <option value="">Select Course</option>
                <option value="BTech">B.Tech</option>
                <option value="BCA">BCA</option>
                <option value="MCA">MCA</option>
            </select>
            <br><br>

            <label>Address:</label>
            <textarea name="address"
            placeholder="Enter your address"
            rows="4" required></textarea>
            <br><br>

            <label>Upload Photo:</label>
            <input type="file" name="photo" accept="image/*">
            <br><br>

            <input type="checkbox" name="terms" required>
            I agree to the terms and conditions.

            <br><br>

            <input type="submit" value="Register">
            <input type="reset" value="Clear">

        </fieldset>

    </form>

</body>
</html>
```

## Output

The browser displays the Student Registration Form with personal details, course selection, photo upload and Register and Clear buttons. Required fields and input constraints trigger browser validation.

![Browser output](output.png)
