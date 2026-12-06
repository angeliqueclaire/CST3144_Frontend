const backendURL = "https://cst3144-backend-e38z.onrender.com";
let webstore = new Vue({
    el: '#app',
    data: {
        sitename: 'Activities',
        showProduct: true,
        showTeacherPage: false,
        totalCart: 0,
        cart: [],
        searchQuery: '',
        sortOrder: 'asc',
        sortOpt: 'price',
        activity: [],
        teachers: [],
        user: {
            email: '',
            firstName: '',
            lastName: '',
            phone: '',
        },
        order: {
            country: '',
            address: '',
            city: '',
            postalCode: '',
        },
        cityOptions: [
            { value: 'DU', text: 'Dubai' },
            { value: 'AD', text: 'Abu Dhabi' },
            { value: 'SHJ', text: 'Sharjah' },
            { value: 'AJM', text: 'Ajman' },
            { value: 'FUJ', text: 'Fujairah' },
            { value: 'RAK', text: 'Ras Al Khaimah' },
            { value: 'UAQ', text: 'Umm Al Quwain' }
        ]
    },

    created: function() {
        console.log("Loading lessons from COLLECTION");
        fetch(backendURL + "/collection/lessons").then (
                function(response) {
                    response.json().then(
                        function(json) {
                            webstore.activity = json;
                            console.log("Lessons received:", json);
                        }
                    )
                }
            )
        fetch(backendURL + "/collection/teachers").then(
            function(response) {
                response.json().then(
                    function(json) {
                        webstore.teachers = json;
                    }
                )
            }
        )
    },

    methods: {
        addToCart: function(activity) {
            this.cart.push(activity);
            activity.availableInventory--
            activity.quantity++;
        },
        removeFromCart: function(item) {
            for (let i = 0; i < this.activity.length; i++) {
                if (this.activity[i].id === item.id) {
                    this.activity[i].availableInventory++;
                    this.activity[i].quantity--;
                    break;
                }
            }
            for (let j = 0; j < this.cart.length; j++) {
                if (this.cart[j].id === item.id) {
                    this.cart.splice(j,1);
                    break;
                }
            }
            if(this.cart.length == 0) {
                this.showProduct = true;
            }
        },  
        showCheckout: function() {
            this.showProduct = this.showProduct ? false:true;
            if (this.cart.length == 0) {
                this.showProduct = !this.showProduct;
            }
            this.showProduct = false;
            this.showTeacherPage = false;
        },  
        showTeachers: function() {
            if (this.showTeacherPage) {
                this.showTeacherPage = false;
                this.showProduct = true;
            }
            else {
                this.showTeacherPage = true;
                this.showProduct = false;
            }
        },

        searchTeacher: function(teacher) {
            this.searchQuery = teacher.firstname + " " + teacher.lastname;
            this.showProduct = true;
            this.showTeacherPage = false;

            this.searchLessons();
        },
        validateForm: function() {
            if (!this.errors) {
                alert("Please enter valid personal information.");
                return false;
            }
            if (!this.order.country || !this.order.address || !this.order.city || !this.order.postalCode) {
                alert("Please fill in all required fields.");
                return false;
            }
            if (this.order.postalCode.length !== 5) {
                alert("Please enter a valid postal code.");
                return false;
            }
            else {
                return true;
            }
        },
        submitForm: function() {
            const form = document.getElementById("userInfo")
            if (this.validateForm()) {
            var orderData = {
                firstName: this.user.firstName,
                lastName: this.user.lastName,
                phone: this.user.phone,
                postalCode: this.order.postalCode,
                lessonIDs: [],
                numOfSpaces: []
            };

            for (var i = 0; i < this.cartSlots.length; i++) {
                orderData.lessonIDs.push(this.cartSlots[i].id);
                orderData.numOfSpaces.push(this.cartSlots[i].quantity);
            }

            fetch(backendURL + "/collection/orders", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify(orderData)
                })
                .then(function(response) {
                    return response.json();
                })
                .then(function(data) {
                    alert(data.message);

                for (var i = 0; i < webstore.cartSlots.length; i++) {
                    fetch(backendURL + "/collection/lessons/" + webstore.cartSlots[i].id, {
                        method: "PUT",
                        headers: {
                            "Content-Type": "application/json"
                        },
                        body: JSON.stringify({
                            availableInventory: webstore.cartSlots[i].availableInventory,
                            quantity: webstore.cartSlots[i].quantity
                        })
                    })

                    .then(function(response) {
                        return response.json();
                    })

                    .then(function(data) {
                        console.log(data.message);
                    })

                    .catch(function(error) {
                        console.log("PUT Error:", error);
                    });
                }
                
                webstore.user.email = '';
                webstore.user.firstName = '';
                webstore.user.lastName = '';
                webstore.user.phone = '';

                webstore.order.country = '';
                webstore.order.address = '';
                webstore.order.city = '';
                webstore.order.postalCode = '';

                webstore.cart = [];

                webstore.showProduct = true;
            })
            
            .catch(function(error) {
                console.log("POST Error:", error);
            });
        }},
        
        sort: function() {
        function compare(a, b) {
            let order = webstore.sortOrder;
            let option = webstore.sortOpt;

            if (option == 'price') {
                if (order == 'asc') {
                    if (a.price < b.price) return -1;
                    if (a.price > b.price) return 1;
                    return 0;
                }
                else if (order == 'desc') {
                    if (a.price < b.price) return 1;
                    if (a.price > b.price) return -1;
                    return 0;
                }
            }

            else if (option == 'class') {
                if (order == 'asc') {
                    if (a.class < b.class) return -1;
                    if (a.class > b.class) return 1;
                    return 0;
                }
                else if (order == 'desc') {
                    if (a.class < b.class) return 1;
                    if (a.class > b.class) return -1;
                    return 0;
                }
            }

            else if (option == 'location') {
                if (order == 'asc') {
                    if (a.location < b.location) return -1;
                    if (a.location > b.location) return 1;
                    return 0;
                }
                else if (order == 'desc') {
                    if (a.location < b.location) return 1;
                    if (a.location > b.location) return -1;
                    return 0;
                }
            }
            return 0;
        }

        this.activity.sort(compare);
    },

    searchLessons: function() {
        var webstore = this;

        fetch(backendURL + '/collection/search?q=' + this.searchQuery)
        .then(function(response) {
            return response.json();
        })
        .then(function(data) {
            webstore.activity = data;
        });
    },


    },
    computed: {
        errors: function() {
            return this.user.phone.length == 10 &&
            /^\d+$/.test(this.user.phone) &&
            /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(this.user.email) &&
            /^[A-Za-z]+$/.test(this.user.firstName) &&
            /^[A-Za-z]+$/.test(this.user.lastName); 
        },
        cartItemCount: function() {
            return this.cart.length ||"";
        },
        sumOfCart: function() {
        return this.cart.reduce(function(total, item) {
            return total + item.price;
            }, 0);   
        },
        cartSlots: function() {
            return Object.values(
                this.cart.reduce(function(slots, item) {
                    if(slots[item.id]) {
                        slots[item.id].quantity++;
                    } else {
                        slots[item.id] = {
                            id: item.id,
                            image: item.image,
                            rating: item.rating,
                            class: item.class,
                            location: item.location,
                            price: item.price,
                            quantity: 1,
                            teacher: item.teacher,
                            availableInventory: item.availableInventory
                        };
                    }
                    return slots;
                }, {})
            )
        },
    }
    
});