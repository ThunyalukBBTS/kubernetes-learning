# Kubernetes for Academy by P'Aki (2025-10-05)

-   When type `google.com` on web browser. How it works?
-   Client-server architecture

## History

-   The Bare Metal Era (1990-2000): Single physical machine runs single application.
    -   Vertical scaling: Add more CPU, RAM etc.
    -   Horizontal scaling: Run more app in one machine
    -   Load balancing
        -   DNS
        -   External load balancers
        -   Gateway/ Proxy
        -   Application
-   The VM Era (2000-2010)
    -   Virtual machine
        -   A physical machine runs multiple Virtual machine
        -   Better resource utilization
        -   Faster provision
        -   Start a new machine in minutes
    -   VPS
        -   Rent a slice of a physical server
        -   No longer needs to own a server
        -   Cost reduction
    -   Cloud: Large scale VPS, more service than VPS
        -   Globally available
        -   More options on pricing model
        -   Cheaper
        -   Simpler configularation
        -   More integrated services
            -   Load balancers
            -   Secrete manager
            -   Monitoring
    -   Configuration Management
        -   Set up a machine (Install Linux)
        -   Can misconfiguration
        -   Infrastructure as Code
        -   **Tools**: Ansible, Puppet, Chef
-   The Container Era (2010 - Present)
    -   Container vs VMs
        -   More lightweight
        -   Share host OS kernel
        -   Isolation at process level
        -   Fast startup: Start a new service in seconds
        -   Portable
        -   Simpler than Configuration Management
        -   VM fought back: Attemp to create package format: Vagrant
    -   Docker Swarm: First **Orchestration** Attempt
        -   **Manage container across machines**
        -   Load balancing
        -   Scaling
        -   Service discovery
        -   Rolling updates: Seamless service downtime when deploy update
        -   Write one config and docker swarm will take care of it
    -   Kubernetes (2014 - Present)
        -   Kubernetes originates from Greak, meaning `Helmsman` or `Pilot`
        -   K8S was Google's internal project
        -   Container Orchestration
        -   Load balancing, Scaling, Service discovery, Rolling updates, Storage, Security, more Plugins

## Running K8S

-   Minikube is K8S simulator in local machine
-   Start `minikube start`, status checking `minikube status`, delete simulator in docker `minikube delete`
    ![alt text](image.png)
-   Master-Worker architecture
    -   Separation of concern (control and excute)
    -   Scalability
    -   Fault tolerance
-   Control plane
    -   kube-apiserver: Communicate
    -   etcd: Store cluster states (cluster state database)
    -   kube-controller-manager: Maintain desired states
    -   kube-scheduler: Optimize pods placement
-   Woker nodes - Watch API server for pod assignment - Start, stop, and manage containers - Report status to API server - Run pods - Make applications reachable
    ![alt text](image-2.png)
-   Namespace: separate workspace in kube
-   Pods: Smallest application runner in k8s
    -   A group of one or more container
    -   Shared runtime environment
    -   Atomic
        ![alt text](image-3.png)
-   Deployments: Pod template
    -   manage pod
    -   describe a desired state
    -   change state of workloads to desired state
-   Service
    -   Cluster IP map to pods IP
-   Ingress
    -   route traffic from outside the cluster
    -   Ingress resource (rules)
    -   Ingress controller (engine)
-   Configmap
    -   Store **non-confidential** data
    -   Pods can consume configmap's data as environment variables, files in a volume, command line arguments.
-   Secret
    -   Store **sensitive data** in base64
    -   Pods can use like Configmap
    -   [Sealed-secrets](https://github.com/bitnami-labs/sealed-secrets/releases)
        -   install cluster-side controller
        -   install client
    -   [External secret](https://external-secrets.io) operator
    -   [Vault](https://www.hashicorp.com/en/products/vault)
-   Helm
    -   Manage complexity files
    -   Templating
    -   Version control
    -   Reusability
    -   Components
        -   Chart
        -   Release
        -   Repository

## Commands

-   Basic:
    `kubectl get node` get all node, `kubectl get pod -A` get all pod
    ![alt text](image-1.png)
-   Namespace management:
    -   `kubectl get namespaces` get all namespace
    -   `kubectl create namespace <name>` create namespace
-   Pod manage
    -   `kubectl run nginx-pod --image=nginx -n academy` run nginx pod from nginx image `kubectl run <pod name> --image=<image name> -n <namespace>`
    -   `kubectl describe pod <pod_name> -n <namespace>`
    -   `kubectl delete pod <pod_name>`
    -   `kubectl get pod -n <namespace>`
-   Port forwarding
    -   `kubectl port-forward -n academy pod/nginx-pod 80:80`, `kubectl port-forward -n <namespace> <kind>/<name> <>`
-   Namespace management
    -   List name space `kubectl get namespace` -> `kubens`
    -   Swithing context namespace: `kubens <namespace>`
-   Deployment
    -   `kubectl create deployment <name> --image=<image_name_tag>`
    -   `kubectl get deployment`
-   Apply configuration from yaml file `kubectl apply -f <file_path>`
    ```yaml
    apiVersion: apps/v1
    kind: Deployment
    metadata:
        name: myapi
        labels:
            app: myapi
    spec:
        replicas: 3
        selector:
            matchLabels:
            app: myapi
        template:
            metadata:
                labels:
                    app: myapi
            spec:
                containers:
                    - name: myapi
                    image: bigbossthunyaluk/api-server
                    ports:
                        - containerPort: 3000
    ```
-   Node
    -   `minikube node add --worker=true` create new node
        ![alt text](image-4.png)
-   Rolling update
    -   Edit code and tag with unique tag version then push
    -   `kubectl apply -f <file_name>`
-   Service
    -   create `service.yaml` that point selector match **deployment label**
    ```yaml
    apiVersion: apps/v1
    kind: Service
    metadata:
        name: myapi-service
    spec:
        selector:
            matchLabels:
            app: myapi
        ports:
            - port: 80
            targetPort: 3000
    ```
    -   `kubectl apply -f service.yaml`
    -   Port forwarding `kubectl port-forward service/myapi-service 3000:80`, `kubectl port-forward <svc|service>/<service_name> <src_port>:<dest_port>`
-   Ingress
    -   `minikube addon enable ingress` install ingress to node
    -   `minikube tunnel`
        ![alt text](image-5.png)
    -   create `ingress.yaml` then apply
-   Configmap
    -   create env value in `configmap.yaml`
        ```yaml
        apiVersion: v1
        kind: ConfigMap
        metadata:
            name: api-config
        data:
            YOUR_NAME: "Bigboss Thunyaluk from configmap"
        ```
    -   use ref in deployment
        ```yaml
        apiVersion: apps/v1
        kind: Deployment
        metadata:
            name: myapi
        labels:
            app: myapi
        spec:
            replicas: 3
            selector:
                matchLabels:
                app: myapi
            template:
                metadata:
                labels:
                    app: myapi
                spec:
                containers:
                    - name: myapi
                    image: bigbossthunyaluk/api-server:0.1.1
                    ports:
                        - containerPort: 3000
                    envFrom:
                        - configMapRef:
                            name: api-config
        ```
    -   When need to update env after deployment running must run `kubectl rollout restart deployment <deployment_name>`
-   Secret
    -   create `secret.yaml` with base64 data `echo -n "BIGBOSS THUNYALUK" | base64`
        ```yaml
        apiVersion: v1
        kind: Secret
        metadata:
            name: mysecret
        data:
            YOUR_NAME: QklHQk9TUyBUSFVOWUFMVUs= # base64 encode
        ```
    -   use secretRef in deployment
        ```yaml
        envFrom:
            - secretRef:
                  name: api-secret
        ```
-   sealed-secret
    -   `kubeseal -f secret.yaml -w sealed_secret.yml`
    -   `kubectl apply -f sealed_secret.yml`
    -   Delete old secret and rollout restart deployment
-   Helm
    -   Creating chart `helm create <chart_name>`
    -   install chart `helm install <release_name>  <chart_folder_path>`
    -   uninstall chart `helm uninstall <release_name>`
    -   dry run (like pre-compile) `helm install --dry-run <release_name>  <chart_folder_path>`
    -   create drill hole template `/templates/configmap.yaml` like json data access
        ```yaml
        apiVersion: v1
        kind: ConfigMap
        metadata:
            name: api-config
        data:
            YOUR_NAME: { { .Values.yourName } }
        ```
        then in the `values.yaml`
        ```yaml
        yourName: Bigboss Thunyaluk from configmap (Helm chart)
        ```
    -   Quote: prevent symbol in string
        ```yaml
        apiVersion: v1
        kind: ConfigMap
        metadata:
            name: api-config
        data:
            YOUR_NAME: { { .Values.yourName | quote } }
        ```
        ```yaml
        yourName: ":Bigboss Thunyaluk from configmap (Helm chart)"
        ```
    -   Default
        ```yaml
        apiVersion: v1
        kind: ConfigMap
        metadata:
            name: api-config
        data:
            YOUR_NAME: { { .Values.yourName | default "default name naja" } }
        ```
        ```yaml

        ```
    -   Encode base64
        ```yaml
        apiVersion: v1
        kind: ConfigMap
        metadata:
            name: api-config
        data:
            YOUR_NAME: { { .Values.yourName | b64enc } }
        ```
        ```yaml
        yourName: "Bigboss Thunyaluk from configmap (Helm chart)"
        ```
    -   move all yaml config files to `/templates/` and drill hole and place the value in `values.yaml`
        ![alt text](image-6.png)
    -   when update value and edit helm chart use `helm upgrade <release_name> <chart_folder_path>`
    - use external values.yaml file `helm install <release_name> <chart_folder_path> -f values.yaml `