class apiresponse{
    constructor(statuscode,data,message="success")
    {
        this.statuscode=statuscode
        this.data=data
        this.message=message
        this.success=statuscode<400
        
    //  console.log("data is",data)
    }
}
export default apiresponse

//HTTP response status codes
//information response 100-199
//successfull responses 200-299
//redirection message 300-399
// client error response 400-499
// server error response 500-599
